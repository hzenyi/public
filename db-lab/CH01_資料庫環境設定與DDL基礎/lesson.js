(function () {
      // 1. Reading progress bar
      const progressBar = document.getElementById('readProgress');
      const updateReadProgress = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressBar.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', updateReadProgress, { passive: true });
      updateReadProgress();

      // 2. Active nav highlight
      const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
      const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
          }
        });
      }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
      sections.forEach(sec => observer.observe(sec));

      // 3. Toast helper
      const toast = document.getElementById('toast');
      let toastTimer = null;
      const showToast = (msg) => {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
      };


      document.querySelectorAll('.copy-btn').forEach(button => {
        button.addEventListener('click', async () => {
          const code = button.closest('.code-block').querySelector('pre');
          try {
            await navigator.clipboard.writeText(code.textContent);
            showToast('已複製 SQL');
          } catch {
            window.getSelection().selectAllChildren(code);
            showToast('已選取 SQL，請手動複製');
          }
        });
      });
      const STORAGE_KEY = 'db-lab-ch01-' + document.body.dataset.unit;
      const checkboxes = Array.from(document.querySelectorAll('#checkList input[type="checkbox"]'));
      const checkBarFill = document.getElementById('checkBarFill');
      const checkStat = document.getElementById('checkStat');
      const resetBtn = document.getElementById('resetChecks');

      const loadChecks = () => {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        } catch {
          return {};
        }
      };

      const saveChecks = (state) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {}
      };

      const renderChecks = () => {
        const total = checkboxes.length;
        let done = 0;
        checkboxes.forEach(cb => {
          const isDone = cb.checked;
          if (isDone) done++;
          cb.closest('label').classList.toggle('done', isDone);
        });
        checkBarFill.style.width = ((done / total) * 100) + '%';
        checkStat.textContent = done === total
          ? '全部完成！（' + done + ' / ' + total + ' 項）'
          : '已完成 ' + done + ' / ' + total + ' 項';
      };

      const saved = loadChecks();
      checkboxes.forEach(cb => {
        cb.checked = Boolean(saved[cb.dataset.id]);
        cb.addEventListener('change', () => {
          const st = loadChecks();
          st[cb.dataset.id] = cb.checked;
          saveChecks(st);
          renderChecks();
        });
      });
      resetBtn.addEventListener('click', () => {
        checkboxes.forEach(cb => { cb.checked = false; });
        saveChecks({});
        renderChecks();
        showToast('已重設檢核表進度');
      });
      renderChecks();


      const hints = [...document.querySelectorAll('details')];
      window.addEventListener('beforeprint', () => {
        hints.forEach(hint => {
          hint.dataset.wasOpen = hint.open;
          hint.open = true;
        });
      });
      window.addEventListener('afterprint', () => {
        hints.forEach(hint => hint.open = hint.dataset.wasOpen === 'true');
      });
    })();
