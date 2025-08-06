const getRate = async (from, to) => {
  const res = await fetch(
    `https://v6.exchangerate-api.com/v6/c2942d1a296f8f5703382c3b/latest/${from}`
  );
  const data = await res.json();
  return {
    rate: data.conversion_rates[to],
    date: data.time_last_update_utc,
  };
};

const historyList = document.getElementById("history");

const addToHistory = (from, to, amountFrom, amountTo, rate) => {
  const li = document.createElement("li");

  const now = new Date();
  const formattedDate = now.toLocaleDateString("ru-RU");
  const formattedTime = now.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  li.textContent = `${amountFrom} ${from} = ${amountTo} ${to} (по курсу ${rate.toFixed(
    4
  )}) — ${formattedDate}, ${formattedTime}`;

  historyList.appendChild(li);
};

const convertFromFirst = async (direction = "forward") => {
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;
  const amount1 = parseFloat(document.getElementById("amount1").value);
  const amount2 = parseFloat(document.getElementById("amount2").value);
  const rateInfo = document.getElementById("rateInfo");

  try {
    const { rate, date } = await getRate(from, to);

    if (direction === "forward") {
      if (!isNaN(amount1)) {
        const result = (amount1 * rate).toFixed(2);
        document.getElementById("amount2").value = result;
        rateInfo.innerText = `1 ${from} = ${rate.toFixed(4)} ${to} (обновлено: ${new Date(
          date
        ).toLocaleString()})`;
        addToHistory(from, to, amount1, result, rate);
      }
    } else {
      if (!isNaN(amount2)) {
        const result = (amount2 / rate).toFixed(2);
        document.getElementById("amount1").value = result;
        rateInfo.innerText = `1 ${to} = ${(1 / rate).toFixed(4)} ${from} (обновлено: ${new Date(
          date
        ).toLocaleString()})`;
        addToHistory(to, from, amount2, result, 1 / rate);
      }
    }
  } catch (e) {
    rateInfo.innerText = "Ошибка при получении данных. Попробуйте позже.";
    console.error(e);
  }
};

document.getElementById("convert1").addEventListener("click", () => convertFromFirst("forward"));
document.getElementById("convert2").addEventListener("click", () => convertFromFirst("backward"));

document.getElementById("clearHistory").addEventListener("click", () => {
  historyList.innerHTML = "";
});

const loadCurrencies = async () => {
  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/c2942d1a296f8f5703382c3b/latest/USD`
    );
    const data = await res.json();
    const currencies = Object.keys(data.conversion_rates);

    const fromSelect = document.getElementById("from");
    const toSelect = document.getElementById("to");

    currencies.forEach((currency) => {
      const option1 = document.createElement("option");
      option1.value = currency;
      option1.text = currency;
      fromSelect.appendChild(option1);

      const option2 = document.createElement("option");
      option2.value = currency;
      option2.text = currency;
      toSelect.appendChild(option2);
    });

    fromSelect.value = "USD";
    toSelect.value = "EUR";
  } catch (e) {
    console.error("Ошибка при загрузке валют:", e);
  }
};

loadCurrencies();
