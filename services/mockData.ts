import { DatasetItem, PlanetStatus } from '../types';

// A small subset representing Kepler/TESS data distribution
export const MOCK_DATASET: DatasetItem[] = [
  {
    id: "K0001",
    name: "Kepler-186 f",
    status: PlanetStatus.CONFIRMED,
    discoveryYear: 2014,
    orbitalPeriod: 129.9,
    transitDuration: 4.3,
    transitDepth: 512,
    planetRadius: 1.17,
    equilibriumTemp: 188,
    stellarRadius: 0.52,
    stellarMass: 0.54,
    orbitSemiMajorAxis: 0.432
  },
  {
    id: "K0002",
    name: "Kepler-452 b",
    status: PlanetStatus.CONFIRMED,
    discoveryYear: 2015,
    orbitalPeriod: 384.8,
    transitDuration: 10.5,
    transitDepth: 230,
    planetRadius: 1.63,
    equilibriumTemp: 265,
    stellarRadius: 1.11,
    stellarMass: 1.04,
    orbitSemiMajorAxis: 1.046
  },
  {
    id: "T0001",
    name: "TOI-700 d",
    status: PlanetStatus.CONFIRMED,
    discoveryYear: 2020,
    orbitalPeriod: 37.4,
    transitDuration: 3.1,
    transitDepth: 850,
    planetRadius: 1.14,
    equilibriumTemp: 268,
    stellarRadius: 0.42,
    stellarMass: 0.41,
    orbitSemiMajorAxis: 0.163
  },
  {
    id: "FP001",
    name: "KOI-123.01",
    status: PlanetStatus.FALSE_POSITIVE,
    discoveryYear: 2011,
    orbitalPeriod: 1.2,
    transitDuration: 1.5,
    transitDepth: 15000,
    planetRadius: 25.0, // Too big typically
    equilibriumTemp: 1200,
    stellarRadius: 1.0,
    stellarMass: 1.0,
    orbitSemiMajorAxis: 0.02
  },
  {
    id: "C0001",
    name: "KOI-4878.01",
    status: PlanetStatus.CANDIDATE,
    discoveryYear: 2014,
    orbitalPeriod: 449.0,
    transitDuration: 12.0,
    transitDepth: 180,
    planetRadius: 1.02,
    equilibriumTemp: 256,
    stellarRadius: 1.05,
    stellarMass: 0.98,
    orbitSemiMajorAxis: 1.13
  },
  {
    id: "K0003",
    name: "Kepler-22 b",
    status: PlanetStatus.CONFIRMED,
    discoveryYear: 2011,
    orbitalPeriod: 289.9,
    transitDuration: 7.4,
    transitDepth: 1000,
    planetRadius: 2.38,
    equilibriumTemp: 262,
    stellarRadius: 0.98,
    stellarMass: 0.97,
    orbitSemiMajorAxis: 0.849
  },
  {
    id: "K0004",
    name: "Kepler-16 b",
    status: PlanetStatus.CONFIRMED,
    discoveryYear: 2011,
    orbitalPeriod: 228.7,
    transitDuration: 8.2,
    transitDepth: 1500,
    planetRadius: 8.45,
    equilibriumTemp: 190,
    stellarRadius: 0.65,
    stellarMass: 0.69,
    orbitSemiMajorAxis: 0.704
  },
  {
    id: "FP002",
    name: "KOI-55.01",
    status: PlanetStatus.FALSE_POSITIVE,
    discoveryYear: 2012,
    orbitalPeriod: 0.24,
    transitDuration: 0.8,
    transitDepth: 50,
    planetRadius: 0.05,
    equilibriumTemp: 4000,
    stellarRadius: 0.5,
    stellarMass: 0.5,
    orbitSemiMajorAxis: 0.006
  }
];