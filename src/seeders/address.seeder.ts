import Address from "../modules/address/address.model.ts";
import User from "../modules/users/user.model.ts";

const seedAddresses = async (): Promise<void> => {
  try {
    await Address.deleteMany();

    const first = await User.findOne({ email: "abdelaziz@test.com" }).orFail();
    const second = await User.findOne({ email: "ahmed@test.com" }).orFail();

    await Address.create([
      {
        user: first._id,
        first_name: "Abdelaziz",
        last_name: "Yasser",
        phone: "01012345678",
        address_line1: "123 Tahrir St",
        city: "Cairo",
        postal_code: "11511",
        country: "Egypt",
        is_default: true,
      },
      {
        user: second._id,
        first_name: "Ahmed",
        last_name: "Mohamed",
        phone: "01098765432",
        address_line1: "456 Nile St",
        city: "Giza",
        postal_code: "12611",
        country: "Egypt",
        is_default: true,
      },
    ]);

    console.log("Addresses seeded successfully");
  } catch (err) {
    console.error(`Error seeding addresses: ${err}`);
    throw err;
  }
};

export default seedAddresses;
