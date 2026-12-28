/* 對局傳輸層。UI 只透過 session.send(playerId, action) 推進遊戲。
   目前只有本機實作；線上版可另寫同介面的 RemoteSession（把動作送到伺服器，
   由伺服器執行同一份 engine.js 驗證後廣播 state 與 events）。 */
(()=>{const ZK=globalThis.ZK;
ZK.LocalSession=class{constructor(state){this.state=state}async send(p,action){return ZK.Engine.dispatch(this.state,p,action)}};
})();
