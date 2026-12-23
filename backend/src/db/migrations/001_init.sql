CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE admins (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE uploads (
  id             SERIAL PRIMARY KEY,
  filename       TEXT NOT NULL,
  dataset_type   TEXT NOT NULL CHECK (dataset_type IN ('state_indicators','projects')),
  uploaded_by    INTEGER REFERENCES admins(id),
  rows_total     INTEGER NOT NULL,
  rows_accepted  INTEGER NOT NULL,
  rows_rejected  INTEGER NOT NULL,
  errors         JSONB NOT NULL DEFAULT '[]',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE states (
  id    SERIAL PRIMARY KEY,
  code  TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL UNIQUE,
  geom  geometry(Point, 4326) NOT NULL
);
CREATE INDEX states_geom_gix ON states USING GIST (geom);

CREATE TABLE state_indicators (
  id                              SERIAL PRIMARY KEY,
  state_id                        INTEGER NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  reporting_year                  INTEGER NOT NULL,
  population_millions             NUMERIC CHECK (population_millions >= 0),
  electricity_access_pct          NUMERIC CHECK (electricity_access_pct BETWEEN 0 AND 100),
  grid_supply_reliability_pct     NUMERIC CHECK (grid_supply_reliability_pct BETWEEN 0 AND 100),
  clean_cooking_access_pct        NUMERIC CHECK (clean_cooking_access_pct BETWEEN 0 AND 100),
  mini_grid_sites                 INTEGER CHECK (mini_grid_sites >= 0),
  solar_public_facility_projects  INTEGER CHECK (solar_public_facility_projects >= 0),
  avg_tariff_ngn_kwh              NUMERIC CHECK (avg_tariff_ngn_kwh >= 0),
  data_status                     TEXT NOT NULL,
  upload_id                       INTEGER REFERENCES uploads(id),
  updated_at                      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (state_id, reporting_year)
);

CREATE TABLE projects (
  project_id              TEXT PRIMARY KEY,
  name                    TEXT NOT NULL,
  state_id                INTEGER NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  project_type            TEXT NOT NULL,
  status                  TEXT NOT NULL,
  capacity_kw             NUMERIC CHECK (capacity_kw >= 0),
  beneficiaries_estimate  INTEGER CHECK (beneficiaries_estimate >= 0),
  geom                    geometry(Point, 4326) NOT NULL,
  commissioning_year      INTEGER,
  data_status             TEXT NOT NULL,
  upload_id               INTEGER REFERENCES uploads(id),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX projects_geom_gix  ON projects USING GIST (geom);
CREATE INDEX projects_state_ix  ON projects (state_id);
CREATE INDEX indicators_year_ix ON state_indicators (reporting_year);
