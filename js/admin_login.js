document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const errorMessage = document.getElementById('error-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      errorMessage.textContent = 'Por favor, completa todos los campos.';
      errorMessage.style.display = 'block';
      return;
    }

    try {
      const { data, error } = await supa.auth.signInWithPassword({ email, password });
console.log("DATA:", data);
console.log("ERROR:", error);


      if (error || !data.session) {
        errorMessage.textContent = 'Correo o contraseña incorrectos.';
        errorMessage.style.display = 'block';
      } else {
        errorMessage.textContent = 'Inicio de sesión exitoso. Redirigiendo...';
        errorMessage.style.color = 'green';
        errorMessage.style.display = 'block';
        setTimeout(() => {
          window.location.replace('admin.html');
        }, 1500);
      }
    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      errorMessage.textContent = 'Ocurrió un error. Intenta nuevamente.';
      errorMessage.style.display = 'block';
    }
  });
});
