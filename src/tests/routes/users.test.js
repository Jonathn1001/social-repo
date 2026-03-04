const express = require("express");
const request = require("supertest");
const app = require("../../app");
const UserRepo = require("../../repos/user-repo");
const pool = require("../../pool");
const { randomBytes } = require("crypto");
const { default: migrate } = require("node-pg-migrate");
const format = require("pg-format");

beforeAll(async () => {
  // randomly generated role name to ensure test isolation
  const roleName = `test_role_${randomBytes(8).toString("hex")}`;
  // connect to PG as usual
  await pool.connect({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  // Create a new role
  await pool.query(
    format(`CREATE ROLE %I WITH LOGIN PASSWORD '%I';`, roleName, roleName),
  );
  // Create a schema with the same name
  await pool.query(
    format(`CREATE SCHEMA %I AUTHORIZATION %I;`, roleName, roleName),
  );
  // Disconnect from PG
  await pool.close();
  // Run our migrations against the new database
  await migrate({
    schema: roleName,
    direction: "up",
    log: () => {},
    noLock: true,
    dir: "migrations",
    databaseUrl: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: roleName,
      password: roleName,
      database: process.env.DB_NAME,
    },
  });
  // Connect to the new database with the new role
  await pool.connect({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: roleName,
    password: roleName,
    database: process.env.DB_NAME,
  });
});

afterAll(() => {
  return pool.close();
});

it("create a user", async () => {
  const startingCount = await UserRepo.count();

  await request(app())
    .post("/api/users")
    .send({
      username: "Joh122 Doe",
      email: "john122.doe@example.com",
      password: "password123",
    })
    .expect(201);

  const finishedCount = await UserRepo.count();
  expect(finishedCount).toBe(startingCount + 1);
});
