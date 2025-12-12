function getDayPart(date = new Date()) {
    const hours = date.getHours();
    if (hours >= 5 && hours < 12) return 'Утро';
    if (hours >= 12 && hours < 18) return 'День';
    if (hours >= 18 && hours < 23) return 'Вечер';
    return 'Ночь';
  }
  
  console.log(getDayPart());
  

  const tasks = [
    { text: 'Сделать проект' },
    { text: 'Купить продукты' },
    { text: 'Отправить отчёт по проекту' }
  ];
  
  const result = tasks.filter(t => t.text.toLowerCase().includes('проект'));
  console.log(result);
  

  function normalizeWords(str) {
    const clean = String(str || "").trim();
    if (!clean) return "";

    return clean
        .split(/\s+/)               // режем по пробелам, а не по каждому чиху
        .map(word => {
            const lower = word.toLowerCase();
            return lower[0].toUpperCase() + lower.slice(1);
        })
        .join(" ");
}
 