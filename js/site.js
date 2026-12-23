(function () {
  function applyNovelTitle(title) {
    document.querySelectorAll("[data-novel-title]").forEach(function (el) {
      el.textContent = title;
    });

    var docTitle = document.querySelector("title");
    if (!docTitle) {
      return;
    }
    var current = docTitle.textContent;
    var marker = " · ";
    if (current.indexOf(marker) !== -1) {
      docTitle.textContent = current.split(marker)[0] + marker + title;
    } else if (document.documentElement.getAttribute("data-title-src")) {
      docTitle.textContent = title;
    }
  }

  var titleSrc = document.documentElement.getAttribute("data-title-src");
  if (titleSrc) {
    fetch(titleSrc)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("title fetch failed");
        }
        return response.text();
      })
      .then(function (text) {
        var title = text.trim();
        if (title) {
          applyNovelTitle(title);
        }
      })
      .catch(function () {});
  }

  var catalogEl = document.querySelector("[data-catalog]");
  if (!catalogEl) {
    return;
  }

  fetch(catalogEl.getAttribute("data-catalog"))
    .then(function (response) {
      if (!response.ok) {
        throw new Error("catalog fetch failed");
      }
      return response.json();
    })
    .then(function (catalog) {
      var novels = catalog.novels || [];
      return Promise.all(
        novels.map(function (novel) {
          return fetch(novel.titleFile)
            .then(function (response) {
              if (!response.ok) {
                throw new Error("novel title fetch failed");
              }
              return response.text();
            })
            .then(function (text) {
              return {
                title: text.trim(),
                contents: novel.contents,
              };
            });
        })
      );
    })
    .then(function (novels) {
      catalogEl.innerHTML = "";
      novels.forEach(function (novel) {
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.href = novel.contents;
        link.textContent = novel.title;
        item.appendChild(link);
        catalogEl.appendChild(item);
      });
    })
    .catch(function () {});
})();
