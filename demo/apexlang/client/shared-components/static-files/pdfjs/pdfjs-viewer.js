// PDF.js Viewer Implementation for APEX with BLOB support using apex.server.process
(function() {
  'use strict';
  
  // Configuration
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
  
  // Load PDF.js library
  function loadPDFJS(callback) {
    if (window.pdfjsLib) {
      callback();
      return;
    }
    
    const script = document.createElement('script');
    script.src = PDFJS_CDN + '/pdf.min.js';
    script.onload = function() {
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN + '/pdf.worker.min.js';
      callback();
    };
    document.head.appendChild(script);
  }
  
  // Convert base64 to Uint8Array
  function base64ToUint8Array(base64) {
    const raw = atob(base64);
    const uint8Array = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      uint8Array[i] = raw.charCodeAt(i);
    }
    return uint8Array;
  }
  
  // Get PDF from APEX using apex.server.process
  function getPDFFromAjax(sessionNumber, callback, errorCallback) {
    apex.debug.info('Calling apex.server.process for session:', sessionNumber);
    
    apex.server.process(
      'SERVE_PDF_BLOB',
      {
        x01: sessionNumber
      },
      {
        dataType: 'json',
        success: function(data) {
          apex.debug.info('Process response received:', data);
          
          if (!data.success) {
            apex.debug.error('Process returned error:', data.error);
            errorCallback(new Error(data.error || 'Unknown error'));
            return;
          }
          
          if (!data.pdfData) {
            apex.debug.error('No PDF data in response');
            errorCallback(new Error('No PDF data received'));
            return;
          }
          
          apex.debug.info('PDF data size:', data.size, 'bytes');
          apex.debug.info('Base64 length:', data.pdfData.length, 'characters');
          
          // Convert base64 to Uint8Array
          try {
            const uint8Array = base64ToUint8Array(data.pdfData);
            apex.debug.info('Converted to Uint8Array, length:', uint8Array.length);
            callback(uint8Array);
          } catch (e) {
            apex.debug.error('Error converting base64:', e);
            errorCallback(new Error('Error converting PDF data: ' + e.message));
          }
        },
        error: function(jqXHR, textStatus, errorThrown) {
          apex.debug.error('AJAX error:', textStatus, errorThrown);
          apex.debug.error('Response:', jqXHR.responseText);
          errorCallback(new Error('AJAX error: ' + textStatus + ' - ' + errorThrown));
        }
      }
    );
  }
  
  // Initialize PDF Viewer
  function initPDFViewer() {
    const container = document.querySelector('.pdfjs-viewer-container');
    if (!container) {
      apex.debug.warn('PDF viewer container not found');
      return;
    }
    
    const canvas = container.querySelector('.pdfjs-viewer__canvas');
    const loading = container.querySelector('.pdfjs-viewer__loading');
    const errorDiv = container.querySelector('.pdfjs-viewer__error');
    const errorMsg = errorDiv.querySelector('.pdfjs-viewer__error-message');
    
    const btnPrev = container.querySelector('.pdfjs-viewer__btn--prev');
    const btnNext = container.querySelector('.pdfjs-viewer__btn--next');
    const btnZoomIn = container.querySelector('.pdfjs-viewer__btn--zoom-in');
    const btnZoomOut = container.querySelector('.pdfjs-viewer__btn--zoom-out');
    const btnDownload = container.querySelector('.pdfjs-viewer__btn--download');
    
    const pageNum = container.querySelector('.pdfjs-viewer__page-num');
    const pageCount = container.querySelector('.pdfjs-viewer__page-count');
    const zoomLevel = container.querySelector('.pdfjs-viewer__zoom-level');
    
    /*const sessionNumberInput = apex.item('P10090_SESSION_HASH').getValue();*/
    const sessionNumberInput = document.getElementById('pdfjs-viewer-session');
    const sessionNumber = sessionNumberInput ? sessionNumberInput.value : null;
    
    let pdfDoc = null;
    let currentPage = 1;
    let currentZoom = 0.5; // 50% initial zoom
    let rendering = false;
    let pdfData = null;
    
    // Show error
    function showError(message) {
      loading.style.display = 'none';
      errorMsg.textContent = message;
      errorDiv.style.display = 'flex';
      apex.debug.error('PDF Viewer Error:', message);
    }
    
    // Render page
    function renderPage(num) {
      if (rendering) return;
      rendering = true;
      
      pdfDoc.getPage(num).then(function(page) {
        const viewport = page.getViewport({ scale: currentZoom });
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const renderContext = {
          canvasContext: canvas.getContext('2d'),
          viewport: viewport
        };
        
        page.render(renderContext).promise.then(function() {
          rendering = false;
          pageNum.textContent = num;
          
          // Update button states
          btnPrev.disabled = (num <= 1);
          btnNext.disabled = (num >= pdfDoc.numPages);
          
          // Update zoom display after rendering
          updateZoomDisplay();
        });
      }).catch(function(error) {
        rendering = false;
        showError('Error rendering page: ' + error.message);
      });
    }
    
    // Update zoom display
    function updateZoomDisplay() {
      zoomLevel.textContent = Math.round(currentZoom * 100) + '%';
    }
    
    // Download PDF
    function downloadPDF() {
      if (!pdfData) return;
      
      const blob = new Blob([pdfData], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const docName = apex.item('P10090_DOCNAME').getValue();
      a.download = (docName ? docName : 'document') + '.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    
    // Event handlers
    btnPrev.addEventListener('click', function() {
      if (currentPage <= 1) return;
      currentPage--;
      renderPage(currentPage);
    });
    
    btnNext.addEventListener('click', function() {
      if (currentPage >= pdfDoc.numPages) return;
      currentPage++;
      renderPage(currentPage);
    });
    
    btnZoomIn.addEventListener('click', function() {
      currentZoom = Math.min(currentZoom + 0.25, 3.0);
      updateZoomDisplay();
      renderPage(currentPage);
    });
    
    btnZoomOut.addEventListener('click', function() {
      currentZoom = Math.max(currentZoom - 0.25, 0.5);
      updateZoomDisplay();
      renderPage(currentPage);
    });
    
    btnDownload.addEventListener('click', downloadPDF);
    
    // Load PDF from AJAX
    if (!sessionNumber || sessionNumber === '#SESSION_NUMBER#') {
      showError('No session number provided');
      return;
    }
    
    apex.debug.info('Initializing PDF viewer with session:', sessionNumber);
    
    getPDFFromAjax(
      sessionNumber,
      function(data) {
        pdfData = data;
        apex.debug.info('PDF data loaded, creating document');
        pdfjsLib.getDocument({ data: data }).promise.then(function(pdf) {
          pdfDoc = pdf;
          pageCount.textContent = pdf.numPages;
          loading.style.display = 'none';
          apex.debug.info('PDF loaded successfully, pages:', pdf.numPages);
          renderPage(currentPage); // This will call updateZoomDisplay() after render
        }).catch(function(error) {
          showError('Error loading PDF: ' + error.message);
        });
      },
      function(error) {
        showError('Error fetching PDF: ' + error.message);
      }
    );
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      loadPDFJS(initPDFViewer);
    });
  } else {
      loadPDFJS(initPDFViewer);
  }
})();