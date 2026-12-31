(function () {
  "use strict";

  function norm(text) {
    return (text || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function updateSortHeaders(ths, activeKey, dir) {
    ths.forEach(function (th) {
      var btn = th.querySelector(".sort-th");
      if (!btn) return;
      var key = btn.getAttribute("data-sort");
      var ind = btn.querySelector(".sort-ind");
      var isActive = key === activeKey;
      th.setAttribute("aria-sort", isActive ? (dir === "desc" ? "descending" : "ascending") : "none");
      btn.classList.toggle("is-active", isActive);
      if (ind) {
        ind.textContent = isActive ? (dir === "desc" ? "↓" : "↑") : "↕";
      }
    });
  }

  function updateSegmentedButtons(btns, activeKey, dir) {
    btns.forEach(function (btn) {
      var key = btn.getAttribute("data-sort");
      var isActive = key === activeKey;
      var ind = btn.querySelector(".sort-ind");
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (ind) {
        ind.textContent = isActive ? (dir === "desc" ? " ↓" : " ↑") : "";
      }
    });
  }

  function initChapterTable(root) {
    var table = root.querySelector("table.chapter-table");
    var tbody = table && table.querySelector("tbody");
    if (!table || !tbody) return;

    var searchInput = root.querySelector(".search-input");
    var clearBtn = root.querySelector(".search-clear");
    var countEl = root.querySelector(".table-count");
    var segBtns = Array.prototype.slice.call(root.querySelectorAll(".sort-btn[data-sort]"));
    var ths = Array.prototype.slice.call(table.querySelectorAll("thead th[aria-sort]"));
    var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr.chapter-row"));
    var emptyRow = tbody.querySelector("tr.empty-row");
    var emptyQueryEl = emptyRow && emptyRow.querySelector(".empty-query");
    var resetBtn = emptyRow && emptyRow.querySelector(".empty-reset-btn");
    var total = rows.length;

    var maxVals = { recent: 1, y2026: 1, all: 1 };
    rows.forEach(function (row) {
      ["recent", "y2026", "all"].forEach(function (k) {
        var v = parseInt(row.getAttribute("data-" + k), 10) || 0;
        if (v > maxVals[k]) maxVals[k] = v;
      });
    });

    var state = {
      query: "",
      sortKey: "recent",
      dir: "desc"
    };

    var colIndexMap = { recent: 2, y2026: 3, all: 4 };

    function render() {
      var q = norm(state.query);
      if (clearBtn) {
        clearBtn.hidden = !state.query;
      }

      var sorted = rows.slice().sort(function (a, b) {
        var valA = parseInt(a.getAttribute("data-" + state.sortKey), 10) || 0;
        var valB = parseInt(b.getAttribute("data-" + state.sortKey), 10) || 0;
        if (valA !== valB) {
          return state.dir === "desc" ? valB - valA : valA - valB;
        }
        var rankA = parseInt(a.getAttribute("data-rank"), 10) || 0;
        var rankB = parseInt(b.getAttribute("data-rank"), 10) || 0;
        return rankA - rankB;
      });

      var visibleCount = 0;
      var activeMax = maxVals[state.sortKey] || 1;
      var activeColIdx = colIndexMap[state.sortKey];

      sorted.forEach(function (row, idx) {
        var chapterEl = row.querySelector(".col-chapter");
        var haystack = norm(chapterEl ? chapterEl.textContent : row.textContent);
        var match = !q || haystack.indexOf(q) !== -1;

        row.hidden = !match;
        if (match) visibleCount++;

        var rankCell = row.querySelector("td.col-rank");
        if (rankCell) {
          rankCell.textContent = String(idx + 1);
        }

        var activeVal = parseInt(row.getAttribute("data-" + state.sortKey), 10) || 0;
        var pct = activeVal > 0 ? Math.max(4, Math.round((activeVal / activeMax) * 100)) : 0;

        var mPrimary = row.querySelector(".m-primary");
        if (mPrimary) {
          mPrimary.textContent = activeVal + " Qs";
        }
        var mBar = row.querySelector(".m-bar .bar");
        if (mBar) {
          mBar.style.width = pct + "%";
        }

        var cells = row.children;
        for (var i = 2; i <= 4; i++) {
          if (cells[i]) {
            cells[i].classList.toggle("is-sorted-col", i === activeColIdx);
          }
        }

        tbody.appendChild(row);
      });

      if (emptyRow) {
        emptyRow.hidden = visibleCount > 0;
        if (emptyQueryEl) {
          emptyQueryEl.textContent = state.query.trim();
        }
        tbody.appendChild(emptyRow);
      }

      if (countEl) {
        countEl.textContent = "Showing " + visibleCount + " of " + total + " chapters";
      }

      updateSortHeaders(ths, state.sortKey, state.dir);
      updateSegmentedButtons(segBtns, state.sortKey, state.dir);
    }

    function setSort(key) {
      if (state.sortKey === key) {
        state.dir = state.dir === "desc" ? "asc" : "desc";
      } else {
        state.sortKey = key;
        state.dir = "desc";
      }
      render();
    }

    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        state.query = e.target.value;
        render();
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && state.query) {
          state.query = "";
          searchInput.value = "";
          render();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        render();
      });
    }

    ths.forEach(function (th) {
      var btn = th.querySelector(".sort-th");
      if (!btn) return;
      btn.addEventListener("click", function () {
        setSort(btn.getAttribute("data-sort"));
      });
    });

    segBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSort(btn.getAttribute("data-sort"));
      });
    });

    render();
  }

  function initRoiExplorer(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".subject-tab[data-subject]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll(".roi-panel[data-subject-panel]"));
    var searchInput = root.querySelector(".search-input");
    var clearBtn = root.querySelector(".search-clear");
    var countEl = root.querySelector(".table-count");
    var segBtns = Array.prototype.slice.call(root.querySelectorAll(".sort-btn[data-sort]"));
    var allThs = Array.prototype.slice.call(root.querySelectorAll("thead th[aria-sort]"));
    var emptyBox = root.querySelector(".roi-empty");
    var emptyMsg = emptyBox && emptyBox.querySelector(".empty-msg");
    var resetBtn = emptyBox && emptyBox.querySelector(".empty-reset-btn");

    if (!panels.length) return;

    var panelData = panels.map(function (panel) {
      var tbody = panel.querySelector("tbody");
      var rows = tbody ? Array.prototype.slice.call(tbody.querySelectorAll("tr.subtopic-row")) : [];
      return {
        el: panel,
        subject: panel.getAttribute("data-subject-panel"),
        label: panel.getAttribute("data-subject-label") || "",
        tbody: tbody,
        rows: rows
      };
    });

    var state = {
      subject: "all",
      query: "",
      sortKey: "recent",
      dir: "desc"
    };

    var colIndexMap = { recent: 2, blind: 3, all: 4 };

    function render() {
      var q = norm(state.query);
      if (clearBtn) {
        clearBtn.hidden = !state.query;
      }

      tabs.forEach(function (tab) {
        var active = tab.getAttribute("data-subject") === state.subject;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });

      var totalInScope = 0;
      var visibleTotal = 0;
      var activeColIdx = colIndexMap[state.sortKey];
      var activeLabel = "";

      panelData.forEach(function (p) {
        var inSubject = state.subject === "all" || p.subject === state.subject;
        if (!inSubject) {
          p.el.hidden = true;
          return;
        }
        if (state.subject !== "all") {
          activeLabel = p.label;
        }
        totalInScope += p.rows.length;

        var sorted = p.rows.slice().sort(function (a, b) {
          var valA = parseInt(a.getAttribute("data-" + state.sortKey), 10) || 0;
          var valB = parseInt(b.getAttribute("data-" + state.sortKey), 10) || 0;
          if (valA !== valB) {
            return state.dir === "desc" ? valB - valA : valA - valB;
          }
          var orderA = parseInt(a.getAttribute("data-order"), 10) || 0;
          var orderB = parseInt(b.getAttribute("data-order"), 10) || 0;
          return orderA - orderB;
        });

        var panelVisible = 0;
        sorted.forEach(function (row) {
          var topicCell = row.querySelector(".col-subtopic");
          var haystack = norm((topicCell ? topicCell.textContent : row.textContent) + " " + p.label);
          var match = !q || haystack.indexOf(q) !== -1;
          row.hidden = !match;
          if (match) panelVisible++;

          var cells = row.children;
          for (var i = 2; i <= 4; i++) {
            if (cells[i]) {
              cells[i].classList.toggle("is-sorted-col", i === activeColIdx);
            }
          }

          if (p.tbody) {
            p.tbody.appendChild(row);
          }
        });

        visibleTotal += panelVisible;
        p.el.hidden = panelVisible === 0;
      });

      if (emptyBox) {
        emptyBox.hidden = visibleTotal > 0;
        if (emptyMsg && visibleTotal === 0) {
          var scopeText = state.subject === "all" ? "any subject" : activeLabel;
          emptyMsg.textContent = 'No subtopics match "' + state.query.trim() + '" in ' + scopeText + ".";
        }
      }

      if (countEl) {
        var suffix = state.subject === "all" ? "subtopics" : activeLabel + " subtopics";
        countEl.textContent = "Showing " + visibleTotal + " of " + totalInScope + " " + suffix;
      }

      updateSortHeaders(allThs, state.sortKey, state.dir);
      updateSegmentedButtons(segBtns, state.sortKey, state.dir);
    }

    function setSort(key) {
      if (state.sortKey === key) {
        state.dir = state.dir === "desc" ? "asc" : "desc";
      } else {
        state.sortKey = key;
        state.dir = "desc";
      }
      render();
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        state.subject = tab.getAttribute("data-subject") || "all";
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        state.query = e.target.value;
        render();
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && state.query) {
          state.query = "";
          searchInput.value = "";
          render();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        render();
      });
    }

    allThs.forEach(function (th) {
      var btn = th.querySelector(".sort-th");
      if (!btn) return;
      btn.addEventListener("click", function () {
        setSort(btn.getAttribute("data-sort"));
      });
    });

    segBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSort(btn.getAttribute("data-sort"));
      });
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-chapter-table]").forEach(initChapterTable);
    document.querySelectorAll("[data-roi-explorer]").forEach(initRoiExplorer);
  });
})();
