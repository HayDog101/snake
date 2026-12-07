const loginPannel = document.querySelector<HTMLElement>("#loginPannel");

function getInputValue(): { username: string; password: string } {
    const username = (document.querySelector<HTMLInputElement>("#usernameDisplay")?.value ?? "").trim();
    const password = (document.querySelector<HTMLInputElement>("#passwordDisplay")?.value ?? "").trim();
    return { username, password };
}

async function CreateAccount(username: string, password: string) {
  const response = await fetch('http://localhost:3000/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();

  if (response.ok) {
    console.log('Account created:', data.user);
  } else {
    console.error(data.error);
  }
}

async function Login(username: string, password: string) {
    const response = await fetch("http://localhost:3000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
        sessionStorage.setItem("isLoggedIn", "true");
        window.location.href = "/game.html";
    } else {
        console.error(data.error);
        console.error(data.code);
        console.error(data.message);
    }
}

loginPannel?.addEventListener("click", async (event) => {
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest("button");
    if (!button) return;

    const { value, action } = button.dataset;

    const { username, password } = getInputValue();
    if (action === "login") {
        await Login(username, password);
    } else if (action === "createAccount") {
        await CreateAccount(username, password);
    }
});
