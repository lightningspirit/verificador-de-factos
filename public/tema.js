// Corre antes da primeira pintura, para a página não piscar.
try {
  const tema = localStorage.getItem('tema');
  if (tema === 'claro' || tema === 'escuro') document.documentElement.dataset.tema = tema;
} catch {}
