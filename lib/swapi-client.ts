import { supabaseAdmin } from "./supabase";
import type { PaginatedResponse } from "@/types";

const SWAPI_BASE_URL = "https://swapi.dev/api";

/**
 * Cliente para consumir la API de SWAPI
 */
export class SWAPIClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = SWAPI_BASE_URL;
  }

  /**
   * Obtiene todos los recursos de un endpoint con paginación
   */
  private async fetchAllPages<T>(endpoint: string): Promise<T[]> {
    const results: T[] = [];
    let url = `${this.baseUrl}/${endpoint}/`;

    while (url) {
      const response = await fetch(url);
      const data: PaginatedResponse<T> = await response.json();
      results.push(...data.results);
      url = data.next || "";
    }

    return results;
  }

  /**
   * Descarga y almacena films en la base de datos
   */
  async syncFilms(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const films = await this.fetchAllPages<any>("films");

      // Limpiar tabla antes de insertar
      await supabaseAdmin.from("films").delete().neq("id", 0);

      // Insertar films
      const { error } = await supabaseAdmin.from("films").insert(
        films.map((film) => ({
          title: film.title,
          episode_id: film.episode_id,
          opening_crawl: film.opening_crawl,
          director: film.director,
          producer: film.producer,
          release_date: film.release_date,
          characters: film.characters,
          planets: film.planets,
          starships: film.starships,
          vehicles: film.vehicles,
          species: film.species,
          url: film.url,
          created: film.created,
          edited: film.edited,
        }))
      );

      if (error) throw error;
      return films.length;
    } catch (error) {
      console.error("Error syncing films:", error);
      throw error;
    }
  }

  /**
   * Descarga y almacena people en la base de datos
   */
  async syncPeople(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const people = await this.fetchAllPages<any>("people");

      await supabaseAdmin.from("people").delete().neq("id", 0);

      const { error } = await supabaseAdmin.from("people").insert(
        people.map((person) => ({
          name: person.name,
          height: person.height,
          mass: person.mass,
          hair_color: person.hair_color,
          skin_color: person.skin_color,
          eye_color: person.eye_color,
          birth_year: person.birth_year,
          gender: person.gender,
          homeworld: person.homeworld,
          films: person.films,
          species: person.species,
          vehicles: person.vehicles,
          starships: person.starships,
          url: person.url,
          created: person.created,
          edited: person.edited,
        }))
      );

      if (error) throw error;
      return people.length;
    } catch (error) {
      console.error("Error syncing people:", error);
      throw error;
    }
  }

  /**
   * Descarga y almacena planets en la base de datos
   */
  async syncPlanets(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const planets = await this.fetchAllPages<any>("planets");

      await supabaseAdmin.from("planets").delete().neq("id", 0);

      const { error } = await supabaseAdmin.from("planets").insert(
        planets.map((planet) => ({
          name: planet.name,
          rotation_period: planet.rotation_period,
          orbital_period: planet.orbital_period,
          diameter: planet.diameter,
          climate: planet.climate,
          gravity: planet.gravity,
          terrain: planet.terrain,
          surface_water: planet.surface_water,
          population: planet.population,
          residents: planet.residents,
          films: planet.films,
          url: planet.url,
          created: planet.created,
          edited: planet.edited,
        }))
      );

      if (error) throw error;
      return planets.length;
    } catch (error) {
      console.error("Error syncing planets:", error);
      throw error;
    }
  }

  /**
   * Descarga y almacena species en la base de datos
   */
  async syncSpecies(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const species = await this.fetchAllPages<any>("species");

      await supabaseAdmin.from("species").delete().neq("id", 0);

      const { error } = await supabaseAdmin.from("species").insert(
        species.map((s) => ({
          name: s.name,
          classification: s.classification,
          designation: s.designation,
          average_height: s.average_height,
          skin_colors: s.skin_colors,
          hair_colors: s.hair_colors,
          eye_colors: s.eye_colors,
          average_lifespan: s.average_lifespan,
          homeworld: s.homeworld,
          language: s.language,
          people: s.people,
          films: s.films,
          url: s.url,
          created: s.created,
          edited: s.edited,
        }))
      );

      if (error) throw error;
      return species.length;
    } catch (error) {
      console.error("Error syncing species:", error);
      throw error;
    }
  }

  /**
   * Descarga y almacena starships en la base de datos
   */
  async syncStarships(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const starships = await this.fetchAllPages<any>("starships");

      await supabaseAdmin.from("starships").delete().neq("id", 0);

      const { error } = await supabaseAdmin.from("starships").insert(
        starships.map((ship) => ({
          name: ship.name,
          model: ship.model,
          manufacturer: ship.manufacturer,
          cost_in_credits: ship.cost_in_credits,
          length: ship.length,
          max_atmosphering_speed: ship.max_atmosphering_speed,
          crew: ship.crew,
          passengers: ship.passengers,
          cargo_capacity: ship.cargo_capacity,
          consumables: ship.consumables,
          hyperdrive_rating: ship.hyperdrive_rating,
          mglt: ship.MGLT,
          starship_class: ship.starship_class,
          pilots: ship.pilots,
          films: ship.films,
          url: ship.url,
          created: ship.created,
          edited: ship.edited,
        }))
      );

      if (error) throw error;
      return starships.length;
    } catch (error) {
      console.error("Error syncing starships:", error);
      throw error;
    }
  }

  /**
   * Descarga y almacena vehicles en la base de datos
   */
  async syncVehicles(): Promise<number> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const vehicles = await this.fetchAllPages<any>("vehicles");

      await supabaseAdmin.from("vehicles").delete().neq("id", 0);

      const { error } = await supabaseAdmin.from("vehicles").insert(
        vehicles.map((vehicle) => ({
          name: vehicle.name,
          model: vehicle.model,
          manufacturer: vehicle.manufacturer,
          cost_in_credits: vehicle.cost_in_credits,
          length: vehicle.length,
          max_atmosphering_speed: vehicle.max_atmosphering_speed,
          crew: vehicle.crew,
          passengers: vehicle.passengers,
          cargo_capacity: vehicle.cargo_capacity,
          consumables: vehicle.consumables,
          vehicle_class: vehicle.vehicle_class,
          pilots: vehicle.pilots,
          films: vehicle.films,
          url: vehicle.url,
          created: vehicle.created,
          edited: vehicle.edited,
        }))
      );

      if (error) throw error;
      return vehicles.length;
    } catch (error) {
      console.error("Error syncing vehicles:", error);
      throw error;
    }
  }

  /**
   * Sincroniza todos los recursos
   */
  async syncAll(): Promise<{ [key: string]: number }> {
    const results = {
      films: await this.syncFilms(),
      people: await this.syncPeople(),
      planets: await this.syncPlanets(),
      species: await this.syncSpecies(),
      starships: await this.syncStarships(),
      vehicles: await this.syncVehicles(),
    };

    return results;
  }
}

export const swapiClient = new SWAPIClient();
