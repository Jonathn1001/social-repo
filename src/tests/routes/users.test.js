const request = require("supertest");
const app = require("../../app");
const UserRepo = require("../../repos/user-repo");
const Context = require("../context");

let context;

beforeAll(async () => {
  context = await Context.build();
});

afterAll(() => context.close());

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
