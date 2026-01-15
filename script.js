// Application simple de recettes (client-side)
const recipesEl = document.getElementById('recipes');
const searchEl = document.getElementById('search');
const clearBtn = document.getElementById('clear');

const modal = document.getElementById('modal');
const closeModalBtn = document.getElementById('closeModal');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-description');
const modalIngredients = document.getElementById('modal-ingredients');
const modalSteps = document.getElementById('modal-steps');

let recipes = [];

// Charger recipes.json
async function loadRecipes(){
  try{
    const res = await fetch('recipes.json');
    recipes = await res.json();
    renderRecipes(recipes);
  }catch(e){
    recipesEl.innerHTML = '<p style="color:#b00">Impossible de charger recipes.json</p>';
    console.error(e);
  }
}

function renderRecipes(list){
  if(!list.length){
    recipesEl.innerHTML = '<p>Aucune recette trouvée.</p>';
    return;
  }
  recipesEl.innerHTML = list.map((r, idx) => `
    <article class="card">
      <h3>${escapeHtml(r.title)}</h3>
      <p>${escapeHtml(r.description || '')}</p>
      <div class="tags">${(r.tags||[]).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
      <button data-idx="${idx}">Ouvrir</button>
    </article>
  `).join('');
  // attacher les écouteurs
  recipesEl.querySelectorAll('button[data-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = recipes[btn.dataset.idx];
      openModal(r);
    });
  });
}

function openModal(recipe){
  modalTitle.textContent = recipe.title;
  modalDesc.textContent = recipe.description || '';
  modalIngredients.innerHTML = (recipe.ingredients || []).map(i => `<li>${escapeHtml(i)}</li>`).join('');
  modalSteps.innerHTML = (recipe.steps || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');
  modal.classList.remove('hidden');
}

function closeModal(){ modal.classList.add('hidden'); }

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if(e.target === modal) closeModal(); });

function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

function filterRecipes(q){
  q = q.trim().toLowerCase();
  if(!q) return recipes;
  return recipes.filter(r => {
    const inTitle = r.title.toLowerCase().includes(q);
    const inDesc = (r.description||'').toLowerCase().includes(q);
    const inIngredients = (r.ingredients || []).some(i => i.toLowerCase().includes(q));
    return inTitle || inDesc || inIngredients;
  });
}

searchEl.addEventListener('input', () => {
  const q = searchEl.value;
  renderRecipes(filterRecipes(q));
});

clearBtn.addEventListener('click', () => {
  searchEl.value = '';
  renderRecipes(recipes);
});

// initialisation
loadRecipes();
