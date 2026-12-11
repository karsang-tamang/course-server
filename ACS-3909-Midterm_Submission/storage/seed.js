const Player = require("../models/Player");
const { squadPlayers } = require("../data/squadData");

async function seedPlayers() {
  const operations = squadPlayers.map((p) => ({
    updateOne: {
      filter: { id: p.id },
      update: {
        $set: {
          name: p.name,
          number: p.number,
          nationality: p.nationality,
          position: p.position,
          age: p.age,
          height: p.height,
          description: p.description,
          image: p.image
        }
      },
      upsert: true
    }
  }));

  await Player.bulkWrite(operations);
  console.log("Synced squad players into MongoDB.");
}

module.exports = {
  seedPlayers
};