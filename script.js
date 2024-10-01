const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menu-btn');
const closeBtn = document.getElementById('close-btn');

// Open sidebar when menu button is clicked
menuBtn.addEventListener('click', () => {
    sidebar.classList.add('open');
});

// Close sidebar when close button is clicked
closeBtn.addEventListener('click', () => {
    sidebar.classList.remove('open');
});