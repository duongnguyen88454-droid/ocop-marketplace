import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import { getGeoapifyTileUrl, roundCoord } from '@/lib/geoapify'
import type { Coordinates } from '@/types/geo.types'

interface MiniMapCanvasProps {
  coords: Coordinates
  onSelect: (coords: Coordinates) => void
}

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="width:24px;height:24px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#1B5E20;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 24],
})

// Hiển thị bản đồ Leaflet cho phép kéo ghim hoặc click để chọn tọa độ
export const MiniMapCanvas = ({ coords, onSelect }: MiniMapCanvasProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const onSelectRef = useRef(onSelect)
  const initialRef = useRef(coords)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const { destLat, destLng } = initialRef.current

    const map = L.map(containerRef.current, { center: [destLat, destLng], zoom: 16 })
    L.tileLayer(getGeoapifyTileUrl(), { maxZoom: 20 }).addTo(map)

    const marker = L.marker([destLat, destLng], { draggable: true, icon: pinIcon }).addTo(map)

    marker.on('dragend', () => {
      const pos = marker.getLatLng()
      onSelectRef.current({ destLat: roundCoord(pos.lat), destLng: roundCoord(pos.lng) })
    })

    map.on('click', (e: L.LeafletMouseEvent) => {
      const next = { destLat: roundCoord(e.latlng.lat), destLng: roundCoord(e.latlng.lng) }
      marker.setLatLng([next.destLat, next.destLng])
      onSelectRef.current(next)
    })

    mapRef.current = map
    markerRef.current = marker

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return
    const cur = markerRef.current.getLatLng()
    if (roundCoord(cur.lat) === coords.destLat && roundCoord(cur.lng) === coords.destLng) return

    markerRef.current.setLatLng([coords.destLat, coords.destLng])
    mapRef.current.setView([coords.destLat, coords.destLng], 16)
  }, [coords.destLat, coords.destLng])

  return <div ref={containerRef} className="h-52 w-full rounded-xl border border-border relative z-0 isolate" />
}
