import { USER_ROLES } from "../constants/auth.ts";
import User from "../modules/users/user.model.ts";

const seedUsers = async (): Promise<void> => {
  try {
    await User.deleteMany();

    await User.create([
      {
        first_name: "Admin",
        last_name: "User",
        email: "admin@test.com",
        password: "12345678",
        role: USER_ROLES.ADMIN,
      },
      {
        first_name: "Abdelaziz",
        last_name: "Yasser",
        email: "abdelaziz@test.com",
        password: "12345678",
      },
      {
        first_name: "Ahmed",
        last_name: "Mohamed",
        email: "ahmed@test.com",
        password: "12345678",
      },
    ]);

    console.log("Users seeded successfully");
  } catch (err) {
    console.error(`Error seeding users: ${err}`);
    throw err;
  }
};

export default seedUsers;
