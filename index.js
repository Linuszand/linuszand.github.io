function showProjectDetail(project) {
    const banner = document.querySelector('.main-picture');
    const projectsMain = document.querySelector('main.projects');
    const detailSection = document.getElementById('project-detail');
    if (!detailSection) return;

    document.querySelectorAll('#project-list video').forEach(v => v.pause());

    document.getElementById('detail-title').textContent = project.title || '';
    document.getElementById('detail-role').textContent = project.role || '';
    const detailsEl = document.getElementById('detail-details');
    detailsEl.innerHTML = '';

    if (Array.isArray(project.details)) {
        let currentList = null;

        project.details.forEach(line => {
            if (line.startsWith('- ')) {
                if (!currentList) {
                    currentList = document.createElement('ul');
                    currentList.className = 'detail-bullets';
                    detailsEl.appendChild(currentList);
                }
                const li = document.createElement('li');
                li.textContent = line.slice(2);
                currentList.appendChild(li);
            } else {
                currentList = null;
                const p = document.createElement('p');
                p.textContent = line;
                detailsEl.appendChild(p);
            }
        });
    } else {
        detailsEl.textContent = project.details || project.desc || '';
    }

    const imageContainer = document.getElementById('detail-images');
    imageContainer.innerHTML = '';
    (project.images || []).forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = project.title || 'Project screenshot';
        img.onclick = () => openLightbox(src, img.alt);
        imageContainer.appendChild(img);
    });

    const itchLink = document.getElementById('detail-itch-link');
    if (project.url) {
        itchLink.href = project.url;
        itchLink.style.display = 'inline-block';
    } else {
        itchLink.style.display = 'none';
    }

    if (banner) banner.style.display = 'none';
    if (projectsMain) projectsMain.style.display = 'none';
    detailSection.style.display = 'block';
    window.scrollTo({top: 0, behavior: 'smooth'});
}

function showProjectsHome() {
    const banner = document.querySelector('.main-picture');
    const projectsMain = document.querySelector('main.projects');
    const detailSection = document.getElementById('project-detail');

    if (detailSection) detailSection.style.display = 'none';
    if (banner) banner.style.display = '';
    if (projectsMain) projectsMain.style.display = '';
}

function openLightbox(src, alt) {
    const lightbox = document.getElementById('image-lightbox');
    const img = document.getElementById('lightbox-img');
    if (!lightbox || !img) return;
    img.src = src;
    img.alt = alt || 'Expanded project screenshot';
    lightbox.style.display = 'flex';
}

function closeLightbox() {
    const lightbox = document.getElementById('image-lightbox');
    if (lightbox) lightbox.style.display = 'none';
}

async function init() {
    try {
        const response = await fetch('data.json?t=' + Date.now());
        const data = await response.json();

        const projectList = document.getElementById('project-list');
        const dropdownLinks = document.getElementById('dropdown-links');

        data.projects.forEach(project => {
            const article = document.createElement('article');
            article.className = 'content-outline';
            article.innerHTML = `
                <div class="container">
                    <div class="content">
                        <h1>${project.title}</h1>
                        <div class="video">
                            <video controls><source src="${project.video}" type="video/mp4"></video>
                        </div>
                        <p>${project.desc}</p>
                        <button class="project-buttons" type="button">READ MORE</button>
                    </div>
                </div>`;

            article.querySelector('.project-buttons').onclick = () => showProjectDetail(project);
            projectList.appendChild(article);

            const link = document.createElement('div');
            if (project.linkId) link.id = project.linkId;
            link.textContent = project.title;
            link.onclick = () => window.open(project.url, '_blank', 'noopener,noreferrer');
            dropdownLinks.appendChild(link);
        });

        const backBtn = document.getElementById('back-to-projects');
        if (backBtn) backBtn.onclick = showProjectsHome;

        const lightbox = document.getElementById('image-lightbox');
        const lightboxClose = document.getElementById('lightbox-close');
        if (lightboxClose) {
            lightboxClose.onclick = (e) => {
                e.stopPropagation();
                closeLightbox();
            };
        }
        if (lightbox) {
            lightbox.onclick = (e) => {
                if (e.target === lightbox) closeLightbox();
            };
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });

        // Make "Home" return to the grid if currently viewing a project
        const homeLink = document.querySelector('nav a[href="/"]');
        if (homeLink) {
            homeLink.onclick = (e) => {
                if (document.getElementById('project-detail')?.style.display === 'block') {
                    e.preventDefault();
                    showProjectsHome();
                }
            };
        }

        const nightToggle1 = document.getElementById('toggle-night-mode');
        const nightToggle2 = document.getElementById('toggle-night-mode2');
        if (nightToggle1) nightToggle1.onclick = () => document.body.classList.toggle('night-mode');
        if (nightToggle2) nightToggle2.onclick = () => document.body.classList.toggle('night-mode');
    } catch (error) {
        console.error('Error loading JSON:', error);
    }
}

init();