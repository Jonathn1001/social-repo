const request = require("supertest");
const app = require("../../app");
const UserRepo = require("../../repos/user-repo");
const Context = require("../context");

let context;

beforeAll(async () => {
  context = await Context.build();
});

afterAll(() => context.close());

it("delete a user", async () => {
  const user = await UserRepo.create({
    username: "user3_test",
    email: "user3.test@example.com",
    password: "password123",
  });

  const startingCount = await UserRepo.count();

  await request(app()).delete(`/api/users/${user.id}`).expect(204);

  const finishedCount = await UserRepo.count();
  expect(finishedCount).toBe(startingCount - 1);
});
