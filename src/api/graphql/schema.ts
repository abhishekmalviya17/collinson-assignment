import { buildSchema } from 'graphql';

/**
 * Client-side GraphQL schema (SDL).
 *
 * Open-Meteo is REST-only, so this schema is an abstraction layer: the
 * resolvers (see ./resolvers) fulfil these fields by calling the typed REST
 * clients. Components consume a single GraphQL interface and never see HTTP.
 */
export const typeDefs = /* GraphQL */ `
  type City {
    id: Int!
    name: String!
    country: String!
    countryCode: String!
    admin1: String
    latitude: Float!
    longitude: Float!
    timezone: String!
    population: Int
    displayName: String!
  }

  type CurrentWeather {
    temperature: Float!
    windSpeed: Float!
    weatherCode: Int!
    isDay: Boolean!
    time: String!
  }

  type DayWeather {
    date: String!
    tempMax: Float!
    tempMin: Float!
    precipitationSum: Float!
    snowfallSum: Float!
    windSpeedMax: Float!
    weatherCode: Int!
  }

  type Forecast {
    timezone: String!
    current: CurrentWeather!
    days: [DayWeather!]!
  }

  type Query {
    "Search cities by partial or complete name."
    cities(name: String!, count: Int): [City!]!

    "Multi-day forecast for a coordinate."
    forecast(latitude: Float!, longitude: Float!, days: Int): Forecast!
  }
`;

export const schema = buildSchema(typeDefs);
