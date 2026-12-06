document.addEventListener('DOMContentLoaded', async () => {
    // ==========================================
    // 1. ЗАГРУЗКА НОВОСТЕЙ (для index.html)
    // ==========================================
    const newsContainer = document.getElementById('news-container');
    if (newsContainer) {
        try {
            const indexRes = await fetch(`Posts/News/index.json?t=${Date.now()}`);
            if (!indexRes.ok) throw new Error('Список новостей пуст');

            const postIds = await indexRes.json();
            newsContainer.innerHTML = '';

            for (const id of postIds) {
                const postRes = await fetch(`Posts/News/${id}/post.json?t=${Date.now()}`);
                if (!postRes.ok) continue;
                const item = await postRes.json();

                const article = document.createElement('article');
                article.className = 'news';
                article.innerHTML = `
                    <img src="Posts/News/${id}/${item.image}" alt="Фото новости" class="zoomable-img">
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

    // ==========================================
    // 2. ЗАГРУЗКА ДАННЫХ ГРУППЫ (для groups.html)
    // ==========================================
    const groupsMenu = document.getElementById('groups-menu');
    const groupContent = document.getElementById('group-content');

    if (groupsMenu && groupContent) {
        const groupButtons = groupsMenu.querySelectorAll('.nav-btn');

        const loadGroup = async (folderName, clickedBtn) => {
            groupButtons.forEach(btn => btn.classList.remove('active'));
            clickedBtn.classList.add('active');

            groupContent.innerHTML = '<div class="card"><p>⏳ Загрузка данных группы...</p></div>';

            try {
                const res = await fetch(`Posts/Groups/${folderName}/group.json?t=${Date.now()}`);
                if (!res.ok) throw new Error('Данные пока не добавлены');

                const data = await res.json();

                const teacherHtml = data.teacher
                    ? `<p class="news-date">Воспитатель: ${data.teacher}</p>`
                    : '';

                const photosHtml = (data.photos && data.photos.length > 0)
                    ? `<div class="grid" style="margin-top: 16px;">
                        ${data.photos.map(file => `
                            <div class="card">
                                <img src="Posts/Groups/${folderName}/${file}" alt="${data.title}" class="zoomable-img" loading="lazy">
                            </div>
                        `).join('')}
                       </div>`
                    : '<div class="card"><p>Фотографии этой группы скоро появятся.</p></div>';

                groupContent.innerHTML = `
                    <div class="card">
                        <h3>${data.title || clickedBtn.textContent}</h3>
                        ${teacherHtml}
                        <p>${data.description || ''}</p>
                    </div>
                    ${photosHtml}
                `;
            } catch (err) {
                groupContent.innerHTML = `
                    <div class="card">
                        <h3>${clickedBtn.textContent}</h3>
                        <p>Информация и фотографии для этой группы пока не добавлены через админку.</p>
                    </div>
                `;
            }
        };

        groupButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                loadGroup(btn.dataset.group, btn);
            });
        });
    }

    // ==========================================
    // 3. МОДАЛЬНОЕ ОКНО ДЛЯ ПРОСМОТРА ФОТО
    // ==========================================
    const modal = document.createElement('div');
    modal.id = 'image-modal';
    modal.innerHTML = `<span id="close-modal">&times;</span><img id="modal-img" src="" alt="Просмотр фото">`;
    document.body.appendChild(modal);

    const modalImg = document.getElementById('modal-img');
    const closeModal = document.getElementById('close-modal');

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('zoomable-img')) {
            modal.style.display = 'flex';
            modalImg.src = e.target.src;
        }
    });

    closeModal.addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.style.display = 'none';
    });
});
