document.addEventListener('DOMContentLoaded', async () => {
    // --- 1. ЗАГРУЗКА НОВОСТЕЙ (Posts/News) ---
    const newsContainer = document.getElementById('news-container');

    if (newsContainer) {
        try {
            const indexRes = await fetch(`Posts/News/index.json?t=${Date.now()}`);
            if (!indexRes.ok) throw new Error('Список новостей пока пуст');

            const postIds = await indexRes.json();
            newsContainer.innerHTML = '';

            for (const id of postIds) {
                const postRes = await fetch(`Posts/News/${id}/post.json?t=${Date.now()}`);
                if (!postRes.ok) continue;
                const item = await postRes.json();

                const article = document.createElement('article');
                article.className = 'news';
                article.innerHTML = `
                    ${item.image ? `<img src="Posts/News/${id}/${item.image}" alt="Фото новости" class="zoomable-img">` : ''}
                    <h3>${item.title}</h3>
                    <p>${item.text}</p>
                    <span class="news-date">Пост №${id} • ${item.date}</span>
                `;
                newsContainer.appendChild(article);
            }
        } catch (error) {
            newsContainer.innerHTML = '<div class="card"><p>Новостей пока нет. Добавьте первый пост через admin.html.</p></div>';
        }
    }

    // --- 2. ЗАГРУЗКА ГРУПП (Photos/Groups) ---
    const groupsMenu = document.getElementById('groups-menu');
    const groupContent = document.getElementById('group-content');

    async function loadGroup(folder) {
        groupContent.innerHTML = '<div class="card"><p>Загрузка...</p></div>';
        try {
            const res = await fetch(`Photos/Groups/${folder}/info.json?t=${Date.now()}`);
            if (!res.ok) throw new Error('Раздел пока не заполнен');
            const data = await res.json();

            const photosHtml = (data.photos && data.photos.length > 0)
                ? `<div class="grid" style="width: 100%; margin-top: 15px;">
                    ${data.photos.map(photo => `
                        <img src="Photos/Groups/${folder}/${photo}" alt="${data.title}" class="zoomable-img">
                    `).join('')}
                   </div>`
                : '<p>Фотографии скоро появятся.</p>';

            groupContent.innerHTML = `
                <div class="card">
                    <h3>${data.title}</h3>
                    ${data.age ? `<p><strong>Возраст:</strong> ${data.age}</p>` : ''}
                    ${data.teacher ? `<p><strong>Педагог:</strong> ${data.teacher}</p>` : ''}
                    ${data.description ? `<p>${data.description}</p>` : ''}
                    ${photosHtml}
                </div>
            `;
        } catch (error) {
            groupContent.innerHTML = `<div class="card"><p>${error.message}. Добавьте данные через admin.html.</p></div>`;
        }
    }

    if (groupsMenu && groupContent) {
        groupsMenu.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;

            groupsMenu.querySelectorAll('button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (btn.dataset.folder) {
                loadGroup(btn.dataset.folder);
            }
        });
    }

    // --- 3. УВЕЛИЧЕНИЕ ФОТО ПО КЛИКУ ---
    const modal = document.createElement('div');
    modal.id = 'image-modal';
    modal.innerHTML = `<span id="close-modal">&times;</span><img id="modal-img" src="" alt="Фото">`;
    document.body.appendChild(modal);

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('zoomable-img')) {
            modal.style.display = 'flex';
            document.getElementById('modal-img').src = e.target.src;
        }
    });

    document.getElementById('close-modal').addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
});
