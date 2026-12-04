const leaderboardBody = document.getElementById("leaderboard-records");
const records = JSON.parse(localStorage.getItem("2048-records") || "[]");

if (records.length === 0) {
  leaderboardBody.innerHTML = "<tr><td colspan=\"3\">Пока нет рекордов</td></tr>";
} else {
  records.forEach((record) => {
    const row = document.createElement("tr");

    [record.name, record.score.toLocaleString("ru-RU"), record.date].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    leaderboardBody.append(row);
  });
}
