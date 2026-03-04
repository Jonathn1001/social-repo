const request = require("supertest");
const app = require("../../app");
const UserRepo = require("../../repos/user-repo");
const Context = require("../context");

let context;

beforeAll(async () => {
  context = await Context.build();
});

afterAll(() => context.close());

it("list users", async () => {
  await request(app()).get("/api/users").expect(200);
});
