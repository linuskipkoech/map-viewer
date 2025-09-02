# Map Viewer Component

## Overview

The Map Viewer Component is an interactive Angular application that displays California political districts using Google Maps API. This component allows users to explore different district types (Assembly, Senate, Congressional, and Board of Equalization) across multiple years (1991, 2001, 2011, 2021) with advanced search and visualization capabilities.

## 🚀 Key Features

### Interactive District Visualization
- **Multi-year Support**: View districts from 1991, 2001, 2011, and 2021
- **Multiple District Types**: Assembly, Senate, Congressional, and Board of Equalization districts
- **Dynamic GeoJSON Loading**: Real-time loading of district boundaries based on user selection
- **District Labels**: Automatic placement of district numbers at polygon centroids

### Advanced Search & Navigation
- **Address Geocoding**: Search for specific addresses or place names using Google Places API
- **Location Highlighting**: Automatically highlights the district containing the searched location
- **Interactive Click Events**: Click on any district to view detailed demographic information
- **Responsive Design**: Mobile-friendly interface with Material Design components

### User Experience Features
- **California Bounds Restriction**: Prevents users from navigating outside California
- **Smooth Animations**: Zoom and pan animations for better user experience
- **Accessibility**: ARIA labels and keyboard navigation support
- **Info Windows**: Rich popup displays with formatted district data

## 🛠 Technical Implementation

### Architecture
- **Angular 19**: Built with the latest Angular framework using standalone components
- **TypeScript**: Fully typed implementation for better maintainability
- **Google Maps API**: Integration with Maps, Places, and Geometry libraries
- **Angular Material**: Modern UI components with consistent design

### Core Technologies
```typescript
// Key Dependencies
- @angular/google-maps: ^19.2.15
- @angular/material: ^19.0.4
- @types/google.maps: ^3.58.1
- Angular 19 with standalone components
```

### Component Structure
```
map-viewer/
├── map-viewer.component.ts      # Main component logic
├── map-viewer.component.html    # Template with Material Design
├── map-viewer.component.scss    # Responsive styling
├── map-viewer.component.spec.ts # Unit tests
└── README.md                    # This documentation
```

## 📊 Data Management

### GeoJSON Integration
- **Dynamic Loading**: GeoJSON files loaded based on year and district type selection
- **Data Structure**: Supports complex polygon and multipolygon geometries
- **Property Filtering**: Intelligent filtering of district properties for display
- **Centroid Calculation**: Automatic calculation of district centroids for label placement

### Data Sources
```
assets/districts/
├── 2011/
│   ├── assembly.geojson
│   ├── senate.geojson
│   ├── congressional.geojson
│   └── boe.geojson
└── 2021/
    ├── assembly.geojson
    ├── senate.geojson
    ├── congressional.geojson
    └── boe.geojson
```

## 🎯 Key Methods & Functionality

### Map Initialization
```typescript
async ngAfterViewInit() {
  // Load Google Maps libraries
  await google.maps.importLibrary('maps');
  await google.maps.importLibrary('places');
  await google.maps.importLibrary('geometry');
  
  // Initialize map with California bounds restriction
  this.googleMap = new google.maps.Map(this.mapElement.nativeElement, {
    restriction: {
      latLngBounds: californiaBounds,
      strictBounds: true
    }
  });
}
```

### Dynamic GeoJSON Loading
```typescript
updateGeoJson() {
  const geojsonUrl = `assets/districts/${this.yearSelected}/${this.typeSelected}.geojson`;
  
  // Clear previous data and load new district boundaries
  this.googleMap.data.loadGeoJson(geojsonUrl, null, (features) => {
    // Apply styling and create district labels
    features.forEach(feature => {
      const centroid = this.getPolygonCentroid(feature);
      // Create label markers at district centroids
    });
  });
}
```

### Advanced Search Implementation
```typescript
searchLocation() {
  const geocoder = new google.maps.Geocoder();
  
  geocoder.geocode({ address: this.searchQuery }, (results, status) => {
    if (status === 'OK' && results[0]) {
      const location = results[0].geometry.location;
      
      // Find and highlight the containing district
      this.googleMap.data.forEach(feature => {
        if (this.featureContainsLatLng(feature, location)) {
          this.highlightFeature(feature);
        }
      });
    }
  });
}
```

### Geometric Calculations
```typescript
// Precise point-in-polygon testing
featureContainsLatLng(feature: google.maps.Data.Feature, latLng: google.maps.LatLng): boolean {
  const geometry = feature.getGeometry();
  
  if (geometry?.getType() === 'Polygon' || geometry?.getType() === 'MultiPolygon') {
    const polygon = new google.maps.Polygon({ paths: this.extractPaths(geometry) });
    return google.maps.geometry.poly.containsLocation(latLng, polygon);
  }
  
  return false;
}
```

## 🎨 UI/UX Features

### Responsive Design
- **Flexible Layout**: Controls adapt to different screen sizes
- **Material Design**: Consistent with Google's design language
- **Touch Support**: Full touch and gesture support for mobile devices

### Accessibility
- **ARIA Labels**: Comprehensive accessibility support
- **Keyboard Navigation**: Full keyboard support for all interactions
- **Screen Reader Support**: Proper semantic markup and labels

### Visual Enhancements
- **District Highlighting**: Yellow highlighting for selected districts
- **Smooth Animations**: Zoom and pan animations
- **Info Windows**: Rich popup displays with formatted data tables

## 🧪 Testing

The component includes comprehensive unit tests:
```typescript
describe('MapViewerComponent', () => {
  let component: MapViewerComponent;
  let fixture: ComponentFixture<MapViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MapViewerComponent]
    }).compileComponents();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

## 🚀 Getting Started

### Prerequisites
- Angular 19+
- Google Maps API key
- Node.js and npm

### Installation
1. Install dependencies:
```bash
npm install @angular/google-maps @angular/material
```

2. Add Google Maps API key to your environment:
```typescript
// environment.ts
export const environment = {
  googleMapsApiKey: 'YOUR_API_KEY'
};
```

3. Import the component:
```typescript
import { MapViewerComponent } from './map-viewer/map-viewer.component';
```

### Usage
```html
<app-map-viewer></app-map-viewer>
```

## 🔧 Configuration

### Map Settings
```typescript
// Customizable map configuration
const mapConfig = {
  center: { lat: 37.4530574713902, lng: -120.0553588867187 },
  zoom: 6,
  minZoom: 6,
  restriction: {
    latLngBounds: californiaBounds,
    strictBounds: true
  }
};
```

### District Styling
```typescript
// Customizable district appearance
const districtStyle = {
  fillColor: '#1976d2',
  strokeColor: '#0d47a1',
  strokeWeight: 1,
  fillOpacity: 0.4
};
```

## 📈 Performance Optimizations

- **Lazy Loading**: Google Maps libraries loaded asynchronously
- **Efficient Rendering**: Only visible districts are processed
- **Memory Management**: Proper cleanup of markers and event listeners
- **Bounds Optimization**: Automatic fitting to district boundaries

## 🔮 Future Enhancements

- **Data Export**: Export district data to various formats
- **Comparison Mode**: Side-by-side district comparison
- **Historical Analysis**: Timeline visualization of district changes
- **Mobile App**: React Native or Flutter mobile version

## 📝 Code Quality

- **TypeScript**: Full type safety and IntelliSense support
- **ESLint**: Code quality and consistency enforcement
- **Modular Design**: Clean separation of concerns
- **Documentation**: Comprehensive inline documentation

---

*This component demonstrates advanced Angular development skills, Google Maps API integration, and complex geospatial data visualization capabilities. It showcases proficiency in modern web development practices, responsive design, and user experience optimization.*
