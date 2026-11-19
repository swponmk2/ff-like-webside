const uidInput = document.getElementById("uid");
const sendButton = document.getElementById("send");
const resultBox = document.getElementById("result");
let selectedLikes = "100";

document.querySelectorAll(".choice").forEach(button => {
  button.addEventListener("click", () => {
    selectedLikes = button.dataset.likes;
    document.querySelectorAll(".choice").forEach(b => b.classList.toggle("selected", b === button));
  });
});

sendButton.addEventListener("click", async () => {
  const uid = uidInput.value.trim();
  if (!/^[0-9]{7,15}$/.test(uid)) {
    show("সঠিক UID দিন: ৭–১৫টি সংখ্যা।", false);
    uidInput.focus();
    return;
  }
  sendButton.disabled = true;
  sendButton.textContent = "PLEASE WAIT...";
  show("আপনার Like request পাঠানো হচ্ছে...", null);
  try {
    const response = await fetch("/api/like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, likes: selectedLikes })
    });
    const body = await response.json();
    if (!response.ok || body.success === false) throw new Error(body.error || "Request ব্যর্থ হয়েছে।");
    const d = body.data || {};
    const lines = [
      "✅ Request সম্পন্ন",
      `Player: ${d.PlayerNickname ?? "তথ্য পাওয়া যায়নি"}`,
      `UID: ${d.UID ?? uid}`,
      `Likes before: ${d.LikesbeforeCommand ?? "—"}`,
      `Likes given: ${d.LikesGivenByAPI ?? "—"}`,
      `Likes after: ${d.LikesafterCommand ?? "—"}`,
      `আজকের অবশিষ্ট API limit: ${d.remaining_today ?? "—"}`
    ];
    show(lines.join("\\n"), true);
  } catch (error) {
    show("❌ " + error.message, false);
  } finally {
    sendButton.disabled = false;
    sendButton.innerHTML = 'SEND LIKES <span>➜</span>';
  }
});

function show(message, good) {
  resultBox.textContent = message;
  resultBox.className = "result" + (good === true ? " good" : good === false ? " bad" : "");
}