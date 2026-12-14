/* fondo.js — el trabajo de fondo del robot (fila 965, docs/965-LLEVAR-A-LA-PAGINA-DONDE-SE-HACE.md).
   Lo único que hace: cuando el robot lo pide (`alFrente`), pasa la pestaña de Séneca al frente y da el foco a su ventana, para que quien
   pulsa «Abrir en Séneca» en el Gestor vea Séneca ya en la pantalla. No lee ni guarda nada. Sin IA. */
chrome.runtime.onMessage.addListener(function (m, sender) {
  if (!m || m.tipo !== 'alFrente' || !sender || !sender.tab) return;
  chrome.tabs.update(sender.tab.id, { active: true });
  chrome.windows.update(sender.tab.windowId, { focused: true });
});
