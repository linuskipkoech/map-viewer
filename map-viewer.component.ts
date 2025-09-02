import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../material/material.module';
import { FormsModule } from '@angular/forms';
import { GoogleMap, GoogleMapsModule } from '@angular/google-maps';

@Component({
  selector: 'app-map-viewer',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './map-viewer.component.html',
  styleUrls: ['./map-viewer.component.scss']
})
export class MapViewerComponent implements AfterViewInit {
  @ViewChild('mapElement', { static: true }) mapElement!: ElementRef<HTMLDivElement>;

  googleMap!: google.maps.Map;
  marker!: google.maps.Marker;
  infoWindow!: google.maps.InfoWindow;

  center = { lat: 37.4530574713902, lng: -120.0553588867187 };
  zoom = 6;

  years = ['1991', '2001', '2011', '2021'];
  types = ['assembly', 'senate', 'congressional', 'boe'];
  yearSelected = '2021';
  typeSelected = 'congressional';

  searchQuery = ''; // for the address/name
  clickedFeatureProperties: { [key: string]: any } | null = null;
  // 👉 Restrict the map to California


  highlightedFeature: google.maps.Data.Feature | null = null;

  async ngAfterViewInit() {
    await google.maps.importLibrary('maps');
    await google.maps.importLibrary('places');
    await google.maps.importLibrary("geometry");
    const californiaBounds = {
      north: 54.5,    // a bit above California's northern border
      south: 20.0,    // a bit below the southern border
      west: -140.0,   // more to the west (Pacific)
      east: -100.5,   // more to the east (Arizona/Nevada border)
    };
    this.googleMap = new google.maps.Map(this.mapElement.nativeElement, {
      center: this.center,
      zoom: this.zoom,
      minZoom: 6, // Minimum zoom level

      gestureHandling: 'auto', // enables scroll, pinch, drag, etc.
      zoomControl: true,       // shows zoom control buttons
      scrollwheel: true,       // allows scroll wheel zoom
      disableDoubleClickZoom: false,
      mapTypeControl: false,
      fullscreenControl: false,
      restriction: {
        latLngBounds: californiaBounds,
        strictBounds: true, // Prevent dragging outside
      },
    });
    this.infoWindow = new google.maps.InfoWindow();

    this.marker = new google.maps.Marker({
      map: this.googleMap,
      visible: false,
    });
  
    this.updateGeoJson();
    
    this.googleMap.data.addListener('click', event => {
      const properties: { [key: string]: any } = {};
      const excludedKeys = ['ID', 'AREA', 'DATA', 'MEMBERS', 'LOCKED','MULTIPLE_F','DISTRICT_L','F_DOJ_NH_I','F_DOJ_NH_B','F_DOJ_NH_A','F_NH_WHT_C','F_DEVIATIO','F_CVAP_19','DISTRICT_N','Hispanic Citizen Voting Age Population Percentage'];
    
      event.feature.forEachProperty((value, key) => {
        if (!excludedKeys.includes(key)) {
          properties[key] = value;
        }
      });
    
      this.clickedFeatureProperties = properties;
    
      // Clear previous highlight
      if (this.highlightedFeature && this.highlightedFeature !== event.feature) {
        this.googleMap.data.overrideStyle(this.highlightedFeature, null);
      }
      
    
      // Use the reusable highlight method
      this.highlightFeature(event.feature);
      this.highlightedFeature = event.feature;
    
    // Show info window
const content = `
<div class="popup-info">
  <h3>District Information</h3>
  <table class="popup-table" style="border-collapse: collapse; width: 100%;">
    <tbody>
      ${Object.entries(properties)
        .map(([key, value]) => `
          <tr>
            <td style="border: 1px solid #ccc; padding: 4px;"><strong>${key}</strong></td>
            <td style="border: 1px solid #ccc; padding: 4px ; "><b> ${value}</b></td>
          </tr>
        `)
        .join('')}
    </tbody>
  </table>
</div>
`;

    
      if (!this.infoWindow) {
        this.infoWindow = new google.maps.InfoWindow();
      }
    
      this.infoWindow.setContent(content);
      this.infoWindow.setPosition(event.latLng);
      this.infoWindow.open(this.googleMap);
    });
    
    
    
  }

  
  featureContainsLatLng(feature: google.maps.Data.Feature, latLng: google.maps.LatLng): boolean {
    const geometry = feature.getGeometry();
  
    let contains = false;
    geometry?.forEachLatLng((vertex) => {
      // Not precise for polygons. We'll fix this with a better check.
    });
  
    if (geometry?.getType() === 'Polygon' || geometry?.getType() === 'MultiPolygon') {
      const polygon = new google.maps.Polygon({ paths: this.extractPaths(geometry) });
      contains = google.maps.geometry.poly.containsLocation(latLng, polygon);
    }
  
    return contains;
  }
  
  // Helper to extract LatLng paths from a Data.Geometry
  extractPaths(geometry: google.maps.Data.Geometry): google.maps.LatLng[][] {
    const paths: google.maps.LatLng[][] = [];
  
    if (geometry.getType() === 'Polygon') {
      const polygon = geometry as google.maps.Data.Polygon;
      polygon.getArray().forEach((ring) => {
        paths.push(ring.getArray());
      });
    } else if (geometry.getType() === 'MultiPolygon') {
      const multipolygon = geometry as google.maps.Data.MultiPolygon;
      multipolygon.getArray().forEach(polygon => {
        polygon.getArray().forEach(ring => {
          paths.push(ring.getArray());
        });
      });
    }
  
    return paths;
  }

  getPolygonCentroid(feature: google.maps.Data.Feature): google.maps.LatLng | null {
    const geometry = feature.getGeometry();
    if (!geometry) return null;
  
    // Supports Polygon or MultiPolygon
    let coords: google.maps.LatLngLiteral[] = [];
  
    if (geometry.getType() === 'Polygon') {
      const polygon = geometry as google.maps.Data.Polygon;
      coords = polygon.getArray()[0].getArray().map(latLng => ({ lat: latLng.lat(), lng: latLng.lng() }));
    } else if (geometry.getType() === 'MultiPolygon') {
      const multiPolygon = geometry as google.maps.Data.MultiPolygon;
      coords = multiPolygon.getArray()[0].getArray()[0].getArray().map(latLng => ({ lat: latLng.lat(), lng: latLng.lng() }));
    } else {
      return null;
    }
  
    // Calculate centroid
    let latSum = 0;
    let lngSum = 0;
    coords.forEach(coord => {
      latSum += coord.lat;
      lngSum += coord.lng;
    });
    return new google.maps.LatLng(latSum / coords.length, lngSum / coords.length);
  }
  
  markers: google.maps.Marker[] = [];

updateGeoJson() {
  const geojsonUrl = `assets/districts/${this.yearSelected}/${this.typeSelected}.geojson`;

  // Clear previous features & markers
  this.googleMap.data.forEach(feature => this.googleMap.data.remove(feature));
  this.markers.forEach(marker => marker.setMap(null));
  this.markers = [];

  this.googleMap.data.loadGeoJson(geojsonUrl, null, (features) => {
    const bounds = new google.maps.LatLngBounds();

    features.forEach(feature => {
      this.googleMap.data.overrideStyle(feature, {
        fillColor: '#1976d2',
        strokeColor: '#0d47a1',
        strokeWeight: 1,
        fillOpacity: 0.4,
      });

      const geometry = feature.getGeometry();
      if (geometry) {
        geometry.forEachLatLng(latlng => bounds.extend(latlng));
      }

      // Create label marker
      const centroid = this.getPolygonCentroid(feature);
      if (centroid) {
        const districtNum = feature.getProperty('districtNumber') || feature.getProperty('DISTRICT NUMBER') || 'N/A';
        const labelMarker = new google.maps.Marker({
          position: centroid,
          map: this.googleMap,
          label: {
            text: districtNum.toString(),
            color: 'black',
            fontWeight: 'bold',
            fontSize: '14px',
          },
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 0, // hide circle, only show label
          },
          clickable: false,
        });
        this.markers.push(labelMarker);
      }
    });

    this.googleMap.fitBounds(bounds);
  });

  
  // this.googleMap.data.addListener('click', (event: google.maps.Data.MouseEvent) => {
  //   const feature = event.feature;
  
  //   const selectedKeys = ['DISTRICT NUMBER', 'Not Hispanic or Latino American Indian and Alaska Native', 'TOTAL POPULATION', 'NAME','F_DOJ_NH_I'];
  //   let content = `<div class="popup-info"><h3>District Info</h3><ul>`;
  
  //   selectedKeys.forEach(key => {
  //     const value = feature.getProperty(key);
  //     if (value !== undefined) {
  //       content += `<li><strong>${key}:</strong> ${value}</li>`;
  //     }
  //   });
  
  //   content += `</ul></div>`;
  
  //   this.infoWindow.setContent(content);
  //   this.infoWindow.setPosition(event.latLng);
  //   this.infoWindow.open(this.googleMap);
  // });
  
}


  searchLocation() {
    if (!this.searchQuery.trim()) return;

    const geocoder = new google.maps.Geocoder();

    geocoder.geocode({ address: this.searchQuery }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const location = results[0].geometry.location;

        this.googleMap.setCenter(location);
        this.googleMap.setZoom(10);

        this.marker.setPosition(location);
        this.marker.setVisible(true);
              this.googleMap.data.forEach(feature => {
          if (this.featureContainsLatLng(feature, location)) {
            this.highlightFeature(feature);
          }
        });
      } else {
        console.error('Geocoding failed:', status);
        alert('Location not found.');
      }
    });
  }

  highlightFeature(feature: google.maps.Data.Feature) {
    this.googleMap.data.revertStyle(); // Reset previous styles
  
    this.googleMap.data.overrideStyle(feature, {
      fillColor: '#ffeb3b',
      strokeColor: '#f57f17',
      strokeWeight: 2,
      fillOpacity: 0.6,
    });
  
    // Optional: zoom to feature
    const bounds = new google.maps.LatLngBounds();
    feature.getGeometry()?.forEachLatLng(latlng => bounds.extend(latlng));
    this.googleMap.fitBounds(bounds);
  }
  

  
}
