async function run() {
  try {
    const resp = await fetch('http://localhost:5000/api/quizzes');
    const data = await resp.json();
    console.log('status', resp.status);
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('err', err);
  }
}
run();
