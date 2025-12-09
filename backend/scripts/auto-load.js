import { exec } from "child_process";

function runChunk() {
  console.log("\n🚀 Running next chunk...\n");

  const child = exec("node scripts/load-chunk.js");

  let output = "";

  child.stdout.on("data", (data) => {
    output += data;
    console.log(data);
  });

  child.stderr.on("data", (data) => {
    console.error("ERROR:", data);
  });

  child.on("close", () => {
    if (output.includes("All rows loaded")) {
      console.log("\n🎉 All data loaded!\n");
      return;
    }
    setTimeout(runChunk, 1000);
  });
}

runChunk();
