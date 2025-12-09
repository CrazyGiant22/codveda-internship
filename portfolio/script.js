document.getElementById("contactForm").addEventListener("submit", function(e) {
    e.preventDefault();

    document.getElementById("formMessage").innerText = "Message sent successfully!";
    document.getElementById("formMessage").style.color = "green";

    this.reset();
});
// On-scroll reveal animations
const revealElements = document.querySelectorAll('.project-card, .about, .contact');

function revealOnScroll() {
  revealElements.forEach(el => {
    const position = el.getBoundingClientRect().top;

    if (position < window.innerHeight - 100) {
      el.classList.add('fade-in');
    }
  });
}

window.addEventListener('scroll', revealOnScroll);
