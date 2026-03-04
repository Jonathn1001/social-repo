const request = require("supertest");
const app = require("../../app");
const UserRepo = require("../../repos/user-repo");
const Context = require("../context");

let context;

beforeAll(async () => {
  context = await Context.build();
});

afterAll(() => context.close());

it("get a user by id", async () => {
  const created = await UserRepo.create({
    username: "user2_test",
    email: "user2.test@example.com",
    password: "password123",
  });

  await request(app()).get(`/api/users/${created.id}`).expect(200);
});
