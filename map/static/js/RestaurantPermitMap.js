import React, { useEffect, useState } from "react"

import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import RAW_COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"

function YearSelect({ setFilterVal }) {
  // Filter by the permit issue year for each restaurant
  const startYear = 2026
  const years = [...Array(11).keys()].map((increment) => {
    return startYear - increment
  })
  const options = years.map((year) => {
    return (
      <option value={year} key={year}>
        {year}
      </option>
    )
  })

  return (
    <>
      <label htmlFor="yearSelect" className="fs-3">
        Filter by year:{" "}
      </label>
      <select
        id="yearSelect"
        className="form-select form-select-lg mb-3"
        onChange={(e) => setFilterVal(e.target.value)}
      >
        {options}
      </select>
    </>
  )
}

export default function RestaurantPermitMap() {
  const communityAreaColors = ["#eff3ff", "#bdd7e7", "#6baed6", "#2171b5"]

  const [currentYearData, setCurrentYearData] = useState([])
  const [year, setYear] = useState(2026)

  const yearlyDataEndpoint = `/map-data/?year=${year}`

  const yearPermits = currentYearData.reduce(
    (sum, area) => sum + area.num_permits,
    0
  )

  const maxNumPermits = currentYearData.reduce(
    (max, area) => Math.max(max, area.num_permits),
    0
  )

  useEffect(() => {
    fetch(yearlyDataEndpoint)
      .then((res) => res.json())
      .then((data) => {
        setCurrentYearData(data)
      })
  }, [yearlyDataEndpoint])


  function getColor(percentageOfPermits) {
    if ( percentageOfPermits <= 0.10 ) return communityAreaColors[0]
    else if ( percentageOfPermits <= 0.25 ) return communityAreaColors[1]
    else if ( percentageOfPermits <= 0.5 ) return communityAreaColors[2]
    else return communityAreaColors[3]
  }

  function setAreaInteraction(feature, layer) {
    const featureName = feature.properties.community
    const featureData = currentYearData.find(
      (area) => { return area.name === featureName } )
    const featurePermits = featureData ? featureData.num_permits : 0
    const weighedPercentage = featurePermits / maxNumPermits

    layer.setStyle({
      color: '#AAAAAA',
      weight: 0.8,
      fillColor: getColor(weighedPercentage),
      fillOpacity: 0.35,
    })
    layer.on("mouseover", () => {
      layer.bindPopup(
        `${featureName}<br>Permit Count: ${featurePermits}`
      )
      layer.openPopup()
    })
    layer.on("mouseout", () => {
      layer.closePopup()
    })
  }

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />
      <p className="fs-4">
        Restaurant permits issued this year: {yearPermits}
      </p>
      <p className="fs-4">
        Maximum number of restaurant permits in a single area: {maxNumPermits}
      </p>
      <MapContainer
        id="restaurant-map"
        center={[41.83, -87.67]}
        zoom={11}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
        />
        {currentYearData.length > 0 ? (
          <GeoJSON
            data={RAW_COMMUNITY_AREAS}
            onEachFeature={setAreaInteraction}
            key={maxNumPermits}
          />
        ) : null}
      </MapContainer>
    </>
  )
}
