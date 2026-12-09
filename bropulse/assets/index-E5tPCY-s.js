(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))a(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&a(c)}).observe(document,{childList:!0,subtree:!0});function t(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function a(n){if(n.ep)return;n.ep=!0;const o=t(n);fetch(n.href,o)}})();const h="0xa1077a294dde1b09bb078844df40758a5d0f9a27",j="0x95b303987a60c71504d99aa1b13b4da07b0790ab",_="0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",y="0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",Ee="0xf6f8db0aba00007681f8faf16a0fda1c9b030b11",ue="0x57fde0a71132198bbec939b98976993d8d89d225",fe="0xefd766ccb38eaf1dfd701853bfce31359239f305",pe="0x6b175474e89094c44da98b954eedeac495271d0f",be="0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07",me="0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f",De="0xb17d901469b9208b17d916112988a3fed19b5ca1",ds="0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c",us="0x0deed1486bc52aa0d3e6f8849cec5add6598a162",J={popular:"Popular Coins",wrapped:"Wrapped",bridged:"Bridged",memecoins:"Memecoins",stables:"Stablecoins",perpetuals:"Perpetuals",forked:"Forked"},fs=new Set([h,ds,De,"0x8a810ea8b121d40c3eeb7d6ba79550ed0ed4fcc7"].map(e=>e.toLowerCase())),ps=new Set([ue,fe,be,me,"0x57fde0a71132198bbec939b98976993d8d89d225"].map(e=>e.toLowerCase())),bs=new Set([fe,be,me,us,"0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408"].map(e=>e.toLowerCase())),ms=new Set([h,j,_,y,Ee].map(e=>e.toLowerCase())),Z=[{address:pe,symbol:"pDAI",name:"Forked DAI"},{address:"0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",symbol:"pWBTC",name:"Forked WBTC"},{address:"0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",symbol:"pWETH",name:"Forked WETH"},{address:"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",symbol:"pUSDC",name:"Forked USDC"},{address:"0xdac17f958d2ee523a2206206994597c13d831ec7",symbol:"pUSDT",name:"Forked USDT"}],Te=new Set(Z.map(e=>e.address.toLowerCase()));function hs(e){return Te.has(e.toLowerCase())}function Be(e,s){const t=e.toLowerCase(),a=s.toUpperCase();return Te.has(t)||t===pe?"forked":bs.has(t)||["USDC","USDT","DAI","USDL","PXDC"].includes(a)?"stables":fs.has(t)||["WPLS","WETH","WBTC","EWBTC","WBNB"].includes(a)?"wrapped":ps.has(t)||a.startsWith("E")&&["EHEX","EUSDC","EUSDT","EWBTC","EICSA"].includes(a)?"bridged":["LOAN","PXDC"].includes(a)&&/perp|loan/i.test(s)?"perpetuals":ms.has(t)?"popular":/[^\w]/.test(s)||s.length<=2?"memecoins":"popular"}const p={swap:"https://app.pulsex.com/",swapAlt:"https://piteas.io/",buy:"https://bridge.pulsechain.com/",hex:"https://go.hex.com/",scan:"https://scan.pulsechain.com/",launchpad:"https://launchpad.pulsechain.com/",validatorsStore:"https://validatorstore.com/",graffiti:"https://pulsechain-graffiti-leaderboard.vercel.app/",docsValidators:"https://gitlab.com/pulsechaincom/pulsechain-mainnet",mintPulseX:"https://app.pulsex.com/#/add/v2",mintPortal:"https://tokens.pulsex.com/",liberty:"https://gopulse.com/",dexChart:e=>`https://dexscreener.com/pulsechain/${e}`,scanToken:e=>`https://scan.pulsechain.com/token/${e}`,scanAddress:e=>`https://scan.pulsechain.com/address/${e}`,scanBlock:e=>`https://scan.pulsechain.com/block/${e}`};function Fe(e,s){const t=e.toLowerCase();return t===y?"pHEX":t===ue?"eHEX":t===fe?"DAI":t===pe?"pDAI":t===be?"eUSDC":t===me?"eUSDT":t===De?"eWBTC":s}function Ne(){const e=location.hostname;return e==="127.0.0.1"||e==="localhost"||e==="[::1]"}function gs(e){const s=e.replace(/^\?/,"");return Ne()?`/scan?${s}`:`https://api.scan.pulsechain.com/api?${s}`}function ys(e){const s=e.replace(/^\//,"");return Ne()?`/scan-v2/${s}`:`https://api.scan.pulsechain.com/api/v2/${s}`}function ee(e){return`/bropulse/${e.replace(/^\//,"")}`}const se="bropulse.rpcUrl",D="https://rpc.pulsechain.com",te=369;let ae=null,G=null;async function ge(e){try{const s=await fetch(e,{cache:"no-store"});return s.ok&&(await s.json()).pulsechain?.find(n=>typeof n=="string"&&n.trim())?.trim()||null}catch{return null}}function vs(){return G||(G=(async()=>{ae=await ge(ee("rpc.local.json"))||await ge(ee("rpc.json"))})()),G}function w(){try{const e=localStorage.getItem(se)?.trim();if(e)return e}catch{}return ae||D}function qe(e){const s=e.trim();if(!s){try{localStorage.removeItem(se)}catch{}return}if(!/^https?:\/\//i.test(s))throw new Error("RPC must start with http:// or https://");try{localStorage.setItem(se,s)}catch{throw new Error("Could not save RPC in this browser")}}function ks(){qe("")}async function x(e,s=[],t=w()){const a=await fetch(t,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:Date.now(),method:e,params:s})});if(!a.ok)throw new Error(`RPC HTTP ${a.status}`);const n=await a.json();if(n.error)throw new Error(n.error.message||`RPC error ${n.error.code}`);if(n.result===void 0)throw new Error("RPC returned no result");return n.result}async function $s(e=w()){try{const s=await x("eth_chainId",[],e),t=Number.parseInt(s,16);return Number.isFinite(t)?{ok:!0,chainId:t}:{ok:!1,error:"Bad chainId"}}catch(s){return{ok:!1,error:s instanceof Error?s.message:"RPC probe failed"}}}async function ws(e){return x("eth_getBalance",[e,"latest"])}function K(e){return e&&Number.parseInt(e,16)||0}async function Ls(e=16){const s=w();try{const t=await x("eth_blockNumber",[],s),a=Number.parseInt(t,16);if(!Number.isFinite(a))throw new Error("Bad tip");const n=Array.from({length:e},(c,l)=>a-l).filter(c=>c>=0);return{blocks:await Promise.all(n.map(async c=>{const l=await x("eth_getBlockByNumber",[`0x${c.toString(16)}`,!1],s);return{number:K(l.number)||c,timestamp:K(l.timestamp),txCount:Array.isArray(l.transactions)?l.transactions.length:0,gasUsed:K(l.gasUsed),miner:l.miner||null}})),rpcUrl:s,at:Date.now()}}catch(t){return{blocks:[],rpcUrl:s,at:Date.now(),error:t instanceof Error?t.message:"Activity read failed"}}}async function Oe(e){const s=new URLSearchParams(e).toString(),t=await fetch(gs(s));if(!t.ok)throw new Error(`Blockscout ${t.status}`);return await t.json()}function he(e,s){const t=Math.max(0,Math.min(36,s||18));if(!/^\d+$/.test(e)||e==="0")return 0;const a=e.padStart(t+1,"0"),n=a.slice(0,-t)||"0",o=a.slice(-t);return+`${n}.${o}`}async function Cs(e){const s=await ws(e);return he(s,18)}async function Ss(e){const s=await Oe({module:"account",action:"balance",address:e}),t=typeof s.result=="string"?s.result:"0";return he(t,18)}async function He(e){const s=e.trim().toLowerCase();if(!/^0x[a-f0-9]{40}$/.test(s))throw new Error("Paste a PulseChain address (0x…)");let t=0,a="rpc",n;try{t=await Cs(s)}catch(i){n=i instanceof Error?i.message:"RPC balance failed",t=await Ss(s),a="scan"}const o=await Oe({module:"account",action:"tokenlist",address:s}),c=Array.isArray(o.result)?o.result:[],l=[];for(const i of c){const u=i,d=(u.contractAddress||u.contractaddress||"").toLowerCase();if(!d)continue;const m=Number(u.decimals??18),C=String(u.balance??"0"),L=he(C,m);L>0&&l.push({address:d,symbol:u.symbol||"???",name:u.name||u.symbol||"Token",balance:L,decimals:m,raw:C})}return l.sort((i,u)=>u.balance-i.balance),{address:s,pls:t,tokens:l,plsSource:a,rpcError:n}}const Re=[{address:"0xa1077a294dde1b09bb078844df40758a5d0f9a27",symbol:"WPLS",name:"Wrapped Pulse",section:"wrapped"},{address:"0x95b303987a60c71504d99aa1b13b4da07b0790ab",symbol:"PLSX",name:"PulseX",section:"popular"},{address:"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",symbol:"INC",name:"Incentive",section:"popular"},{address:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",symbol:"pHEX",name:"HEX (Pulse)",section:"popular"},{address:"0x57fde0a71132198bbec939b98976993d8d89d225",symbol:"eHEX",name:"HEX from Ethereum",section:"bridged"},{address:"0xefd766ccb38eaf1dfd701853bfce31359239f305",symbol:"DAI",name:"DAI (bridged)",section:"stables"},{address:"0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07",symbol:"eUSDC",name:"USD Coin",section:"stables"},{address:"0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f",symbol:"eUSDT",name:"Tether USD",section:"stables"},{address:"0x0deed1486bc52aa0d3e6f8849cec5add6598a162",symbol:"USDL",name:"USDL",section:"stables"},{address:"0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408",symbol:"PXDC",name:"PXDC",section:"stables"},{address:"0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c",symbol:"WETH",name:"Wrapped Ether",section:"wrapped"},{address:"0xb17d901469b9208b17d916112988a3fed19b5ca1",symbol:"eWBTC",name:"Wrapped BTC",section:"wrapped"},{address:"0x6b175474e89094c44da98b954eedeac495271d0f",symbol:"pDAI",name:"Forked DAI",section:"forked"},{address:"0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",symbol:"pWBTC",name:"Forked WBTC",section:"forked"},{address:"0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",symbol:"pWETH",name:"Forked WETH",section:"forked"},{address:"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",symbol:"pUSDC",name:"Forked USDC",section:"forked"},{address:"0xdac17f958d2ee523a2206206994597c13d831ec7",symbol:"pUSDT",name:"Forked USDT",section:"forked"},{address:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",symbol:"ATROPA",name:"Atropa",section:"memecoins"},{address:"0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d",symbol:"BEAR",name:"Teddy Bear",section:"memecoins"},{address:"0xec4252e62c6de3d655ca9ce3afc12e553ebba274",symbol:"PUMP",name:"PUMP.tires",section:"memecoins"},{address:"0xe33a5ae21f93acec5cfc0b7b0fdbb65a0f0be5cc",symbol:"MOST",name:"MostWanted",section:"memecoins"},{address:"0xf6f8db0aba00007681f8faf16a0fda1c9b030b11",symbol:"PRVX",name:"ProveX",section:"popular"},{address:"0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2",symbol:"Finvesta",name:"Finvesta",section:"popular"},{address:"0x463413c579d29c26d59a65312657dfce30d545a1",symbol:"TBILL",name:"Treasury Bill",section:"memecoins"},{address:"0x94534eeee131840b1c0f61847c572228bdfdde93",symbol:"pTGC",name:"The Grays Currency",section:"memecoins"},{address:"0x8da17db850315a34532108f0f5458fc0401525f6",symbol:"SOLIDX",name:"Solid X",section:"popular"},{address:"0x456548a9b56efbbd89ca0309edd17a9e20b04018",symbol:"UFO",name:"UFO",section:"memecoins"},{address:"0x042b48a98b37042d58bc8defeeb7ca4ec76e6106",symbol:"GAS",name:"GAS Money",section:"memecoins"},{address:"0xe35a842eb1edca4c710b6c1b1565ce7df13f5996",symbol:"BFF",name:"BFF",section:"memecoins"},{address:"0x770cfa2fb975e7bcaedde234d92c3858c517adca",symbol:"PRINT",name:"PDAI Printer",section:"memecoins"},{address:"0x2401e09ace92c689570a802138d6213486407b24",symbol:"5NOV",name:"5th of November",section:"memecoins"},{address:"0xbbea78397d4d4590882efcc4820f03074ab2ab29",symbol:"XUSD",name:"XUSD",section:"forked"}];function xs(){return Re.map(e=>{const s=e.address.toLowerCase();return{address:s,symbol:Fe(s,e.symbol),name:e.name,priceUsd:null,change:{},volumeUsd:null,liquidityUsd:null,marketCap:null,fdv:null,buys24h:null,sells24h:null,section:e.section??Be(s,e.symbol),logoUrl:null,logoKey:null}})}const As=["PLSX","HEX","INC","WPLS","ATROPA","BEAR","PUMP","MOST","UFO","SOLIDX","DAI","USDC","USDT","eHEX","pDAI","TBILL","PRVX","GAS","BFF","PRINT"],Ps=500,X={ATROPA:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",ATR0PA:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",HEX:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",PHEX:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",EHEX:"0x57fde0a71132198bbec939b98976993d8d89d225",PLSX:"0x95b303987a60c71504d99aa1b13b4da07b0790ab",INC:"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",WPLS:"0xa1077a294dde1b09bb078844df40758a5d0f9a27",PRVX:"0xf6f8db0aba00007681f8faf16a0fda1c9b030b11"};function O(e){return e.toUpperCase().replace(/0/g,"O").replace(/[^A-Z0-9]/g,"")}function Me(e,s,t){const a=e.toLowerCase(),n=O(s),o=X[n]||X[s.toUpperCase()];return!!(o&&a!==o||/atropa/i.test(t)&&a!==X.ATROPA)}function ye(e,s){const t=s.toLowerCase(),a=e.filter(l=>(l.chainId||"").toLowerCase()==="pulsechain"),o=(a.length?a:e).filter(l=>{const i=(l.baseToken?.address||"").toLowerCase(),u=(l.quoteToken?.address||"").toLowerCase();return i===t||u===t});if(!o.length)return null;const c=o.slice();return c.sort((l,i)=>(i.liquidity?.usd||0)-(l.liquidity?.usd||0)),c[0]||null}function Us(e,s){if(!s)return null;const t=e.toLowerCase(),a=(s.baseToken?.address||"").toLowerCase(),n=(s.quoteToken?.address||"").toLowerCase(),o=s.priceUsd!=null?Number(s.priceUsd):NaN;if(!Number.isFinite(o)||o<=0)return null;if(a===t)return o;if(n===t){const c=s.priceNative!=null?Number(s.priceNative):NaN;return!Number.isFinite(c)||c<=0?null:o/c}return null}async function Es(e){const s=new Map,t=[...new Set(e.map(n=>n.toLowerCase()))];for(let n=0;n<t.length;n+=10){const o=t.slice(n,n+10),c=await fetch(`https://api.dexscreener.com/latest/dex/tokens/${o.join(",")}`);if(!c.ok)throw new Error(`DexScreener ${c.status}`);const i=(await c.json()).pairs||[];for(const u of o){const d=ye(i,u);d&&s.set(u,d)}}const a=t.filter(n=>!s.has(n));return await Promise.all(a.map(async n=>{try{const o=await fetch(`https://api.dexscreener.com/latest/dex/tokens/${n}`);if(!o.ok)return;const c=await o.json(),l=ye(c.pairs||[],n);l&&s.set(n,l)}catch{}})),s}async function Ds(){const e=new Map;return await Promise.all(As.map(async s=>{try{const t=await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(s)}`);if(!t.ok)return;const a=await t.json();for(const n of a.pairs||[]){if((n.chainId||"").toLowerCase()!=="pulsechain")continue;const o=(n.baseToken?.address||"").toLowerCase(),c=n.baseToken?.symbol||"",l=n.baseToken?.name||c,i=n.liquidity?.usd||0;if(!o||!c||i<Ps||Me(o,c,l))continue;const u=O(s);if(u.length>=3&&O(c)!==u&&!O(l).includes(u))continue;const d=e.get(o);(!d||i>d.liq)&&e.set(o,{address:o,symbol:c,name:l,liq:i})}}catch{}})),[...e.values()].map(({address:s,symbol:t,name:a})=>({address:s,symbol:t,name:a}))}function Ts(e,s,t,a,n){const o=a?.baseToken?.address?.toLowerCase()===e,c=a?.quoteToken?.address?.toLowerCase()===e,l=o?a?.baseToken?.symbol:c?a?.quoteToken?.symbol:void 0,i=o?a?.baseToken?.name:c?a?.quoteToken?.name:void 0,u=Fe(e,l||s),d=i||t,m=Us(e,a),C=typeof a?.info?.imageUrl=="string"&&a.info.imageUrl?a.info.imageUrl:null,L=o?a?.baseToken?.address||null:c&&a?.quoteToken?.address||null;return{address:e,symbol:u,name:d,priceUsd:Number.isFinite(m)?m:null,change:{m5:typeof a?.priceChange?.m5=="number"?a.priceChange.m5:null,h1:typeof a?.priceChange?.h1=="number"?a.priceChange.h1:null,h6:typeof a?.priceChange?.h6=="number"?a.priceChange.h6:null,h24:typeof a?.priceChange?.h24=="number"?a.priceChange.h24:null,d7:null,d30:null},volumeUsd:typeof a?.volume?.h24=="number"?a.volume.h24:null,liquidityUsd:typeof a?.liquidity?.usd=="number"?a.liquidity.usd:null,marketCap:typeof a?.marketCap=="number"?a.marketCap:null,fdv:typeof a?.fdv=="number"?a.fdv:null,buys24h:typeof a?.txns?.h24?.buys=="number"?a.txns.h24.buys:null,sells24h:typeof a?.txns?.h24?.sells=="number"?a.txns.h24.sells:null,section:n||Be(e,u),logoUrl:C,logoKey:L}}async function Bs(){const e=Re,s=await Ds(),t=new Map;for(const i of e)t.set(i.address.toLowerCase(),{address:i.address.toLowerCase(),symbol:i.symbol,name:i.name,section:i.section});for(const i of s){const u=i.address.toLowerCase();Me(u,i.symbol,i.name)||t.has(u)||t.set(u,{address:u,symbol:i.symbol,name:i.name})}const a=[...t.values()],n=await Es(a.map(i=>i.address)),o=a.map(i=>Ts(i.address,i.symbol,i.name,n.get(i.address),i.section)),c=new Set,l=[];for(const i of o){const u=O(i.symbol),d=X[u];if(d){if(i.address.toLowerCase()!==d||c.has(u))continue;c.add(u)}l.push(i)}return l.sort((i,u)=>(u.liquidityUsd||0)-(i.liquidityUsd||0)),l}function F(e){if(!e)return null;const s=Number.parseInt(e,16);return Number.isFinite(s)?s:null}async function Fs(){const e=w(),s={blockNumber:0,timestamp:null,gasUsed:null,gasLimit:null,txCount:null,peerCount:null,clientVersion:null,rpcUrl:e,at:Date.now()};try{const[t,a,n]=await Promise.all([x("eth_getBlockByNumber",["latest",!1],e),x("net_peerCount",[],e).catch(()=>null),x("web3_clientVersion",[],e).catch(()=>null)]);return{...s,blockNumber:F(t.number)??0,timestamp:F(t.timestamp),gasUsed:F(t.gasUsed),gasLimit:F(t.gasLimit),txCount:Array.isArray(t.transactions)?t.transactions.length:null,peerCount:a?F(a):null,clientVersion:n}}catch(t){return{...s,error:t instanceof Error?t.message:"Tip read failed"}}}const Ns="https://ethereum-rpc.publicnode.com",qs=21e3;function Os(e){return Number(e)/1e9}async function ve(e,s){try{const t=await x("eth_gasPrice",[],s),a=BigInt(t),n=Os(a),o=Number(a*BigInt(qs))/1e18;return{label:e,gasPriceWei:a,gasPriceGwei:n,transferNative:o}}catch(t){return{label:e,gasPriceWei:0n,gasPriceGwei:NaN,transferNative:NaN,error:t instanceof Error?t.message:"gas read failed"}}}async function Hs(e){try{const s=await x("eth_blockNumber",[],e);return Number.parseInt(s,16)}catch{return null}}async function Rs(){const e=w(),[s,t,a]=await Promise.all([ve("PulseChain",e),ve("Ethereum",Ns),Hs(e)]);let n=null;return Number.isFinite(s.gasPriceGwei)&&Number.isFinite(t.gasPriceGwei)&&s.gasPriceGwei>0&&(n=t.gasPriceGwei/s.gasPriceGwei),{pulse:s,eth:t,cheaperFactor:n,tipBlock:a,at:Date.now()}}const Ms="0x5c9302c9",Is="0xc3124525";function ke(e,s){const t=e.startsWith("0x")?e.slice(2):e,a=s*64,n=t.slice(a,a+64);return n.length<64?0n:BigInt("0x"+n)}function Xs(e){return Number(e)/1e8}async function $e(e){return x("eth_call",[{to:y,data:e},"latest"],w())}async function Ws(){const e={address:y,lockedHearts:null,currentDay:null,at:Date.now()};try{const[s,t]=await Promise.all([$e(Ms),$e(Is)]);return{...e,currentDay:Number(ke(s,0)),lockedHearts:Xs(ke(t,0))}}catch(s){return{...e,error:s instanceof Error?s.message:"HEX locked read failed"}}}const Vs=[{symbol:"WPLS",address:h},{symbol:"PLSX",address:j},{symbol:"HEX",address:y},{symbol:"INC",address:_},{symbol:"PRVX",address:Ee}],N=[{name:"poseidon",minUsd:1e6},{name:"whale",minUsd:1e5},{name:"shark",minUsd:1e4},{name:"dolphin",minUsd:1e3},{name:"squid",minUsd:100},{name:"turtle",minUsd:0}];function js(e,s){const t=Math.max(0,Math.min(36,s||18));if(!/^\d+$/.test(e)||e==="0")return 0;const a=e.padStart(t+1,"0"),n=a.slice(0,-t)||"0",o=a.slice(-t);return+`${n}.${o}`}async function _s(e){const s=await fetch(ys(`tokens/${e}/holders`));if(!s.ok)throw new Error(`Scan holders ${s.status}`);const t=await s.json();return(Array.isArray(t.items)?t.items:[]).map(n=>{const o=(n.address?.hash||"").toLowerCase(),c=String(n.value||"0"),l=Number(n.token?.decimals??(e===y.toLowerCase()?8:18));return{address:o,value:c,decimals:l}}).filter(n=>n.address)}function Gs(e){const s={poseidon:0,whale:0,shark:0,dolphin:0,squid:0,turtle:0};for(const t of e){const a=t.usd??0,n=N.find(o=>a>=o.minUsd)||N[N.length-1];s[n.name]+=1}return N.map(t=>({name:t.name,minUsd:t.minUsd,count:s[t.name]}))}function ne(){return Vs.slice()}async function Ks(e,s,t){const a=e.toLowerCase();try{const o=(await _s(a)).map(c=>{const l=js(c.value,c.decimals),i=t!=null&&Number.isFinite(t)?l*t:null;return{address:c.address,balance:l,usd:i}});return{token:a,symbol:s,priceUsd:t,holders:o,buckets:Gs(o),at:Date.now()}}catch(n){return{token:a,symbol:s,priceUsd:t,holders:[],buckets:N.map(o=>({name:o.name,minUsd:o.minUsd,count:0})),at:Date.now(),error:n instanceof Error?n.message:"Leagues failed"}}}function b(e,s=2){if(e==null||!Number.isFinite(e))return"—";const t=Math.abs(e);return t>=1e9?`$${(e/1e9).toFixed(2)}B`:t>=1e6?`$${(e/1e6).toFixed(2)}M`:t>=1e3?`$${(e/1e3).toFixed(1)}K`:t>=1?`$${e.toFixed(s)}`:t>=.01?`$${e.toFixed(4)}`:t>=1e-6?`$${e.toPrecision(4)}`:`$${e.toExponential(2)}`}function Ys(e,s=2){if(e==null||!Number.isFinite(e))return"—";const t=Math.abs(e);return`${t>=1e9?`${(e/1e9).toFixed(2)}B`:t>=1e6?`${(e/1e6).toFixed(2)}M`:t>=1e3?`${(e/1e3).toFixed(1)}K`:t>=1?e.toFixed(s):t>=.01?e.toFixed(4):t>=1e-6?e.toPrecision(4):e.toExponential(2)} PLS`}function Ie(e,s,t,a=2){return t?b(e,a):e==null||!Number.isFinite(e)||s==null||!(s>0)?"—":Ys(e/s,a)}function g(e){if(e==null||!Number.isFinite(e))return"—";const s=Math.abs(e);return s>=1e9?`${(e/1e9).toFixed(2)}B`:s>=1e6?`${(e/1e6).toFixed(2)}M`:s>=1e3?`${(e/1e3).toFixed(2)}K`:s>=1?e.toFixed(4):s>=1e-4?e.toFixed(6):e.toExponential(2)}function P(e){return e==null||!Number.isFinite(e)?"—":`${e>0?"+":""}${e.toFixed(2)}%`}function B(e){return`${e.slice(0,6)}…${e.slice(-4)}`}const zs={"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":"0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39","0x95b303987a60c71504d99aa1b13b4da07b0790ab":"0x95B303987A60C71504D99Aa1b13B4DA07b0790ab","0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":"0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d","0x57fde0a71132198bbec939b98976993d8d89d225":"0x57fde0a71132198BBeC939B98976993d8D89D225","0xefd766ccb38eaf1dfd701853bfce31359239f305":"0xefD766CcB38EaF1dfd701853BFCe31359239F305","0x6b175474e89094c44da98b954eedeac495271d0f":"0x6B175474E89094C44Da98b954EedeAC495271d0F","0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2":"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2","0x2260fac5e5542a773aa44fbcfedf7c193bc2c599":"0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599","0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","0xdac17f958d2ee523a2206206994597c13d831ec7":"0xdAC17F958D2ee523a2206206994597C13D831ec7","0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07":"0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07","0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f":"0x0Cb6f5a34Ad42ec934882A05265A7d5F59B51A2f","0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c":"0x02Ddd04e3F455D838cd1249292C58f3B79e3C3C","0xb17d901469b9208b17d916112988a3fed19b5ca1":"0xb17D901469B9208B17d916112988A3FeD19b5cA1","0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6":"0xCc78A0acDF847A2C1714D2A925bB4477df5d48a6"},Qs={"0xa1077a294dde1b09bb078844df40758a5d0f9a27":"logos/pls.png","0x95b303987a60c71504d99aa1b13b4da07b0790ab":"logos/plsx.png","0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":"logos/inc.png","0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":"logos/hex.png","0x57fde0a71132198bbec939b98976993d8d89d225":"logos/ehex.png","0xf6f8db0aba00007681f8faf16a0fda1c9b030b11":"logos/prvx.png","0xefd766ccb38eaf1dfd701853bfce31359239f305":"logos/dai.png","0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07":"logos/eusdc.png","0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f":"logos/eusdt.png","0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c":"logos/weth.png","0xb17d901469b9208b17d916112988a3fed19b5ca1":"logos/ewbtc.png","0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6":"logos/atropa.png","0x6b175474e89094c44da98b954eedeac495271d0f":"logos/pdai.png","0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2":"logos/pweth.png","0x2260fac5e5542a773aa44fbcfedf7c193bc2c599":"logos/pwbtc.png","0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":"logos/pusdc.png","0xdac17f958d2ee523a2206206994597c13d831ec7":"logos/pusdt.png","0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d":"logos/bear.png","0xec4252e62c6de3d655ca9ce3afc12e553ebba274":"logos/pump.png","0x8da17db850315a34532108f0f5458fc0401525f6":"logos/solidx.png","0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2":"logos/finvesta.png"};function Js(e){const s=Qs[e.toLowerCase()];return s?ee(s):void 0}function Zs(e){return`https://dd.dexscreener.com/ds-data/tokens/pulsechain/${e.toLowerCase()}.png`}function we(e){const s=e.toLowerCase(),t=zs[s]||(/[A-F]/.test(e.slice(2))?e:null);return t?`https://raw.githubusercontent.com/piteasio/app-tokens/main/token-logo/${t}.png`:null}function et(e,s,t){const a=e.toLowerCase(),n=[],o=Js(a);o&&n.push(o),n.push(Zs(a));const c=t&&we(t)||we(e);return c&&n.push(c),s&&!s.includes("cdn.dexscreener.com/cms/")&&n.push(s),[...new Set(n.filter(Boolean))]}function A(e,s,t,a="",n){const o=et(e,t,n),c=o[0]||"",l=o.slice(1).join("|"),i=a.trim();return`<span class="tok-logo-wrap" data-fallbacks="${Y(l)}">
    <img class="tok-logo${i?` ${Y(i)}`:""}" src="${Y(c)}" alt="" width="34" height="34" decoding="async"
      onerror="window.__bpLogoFail&&window.__bpLogoFail(this)" />
    <span class="tok-logo-fallback" hidden aria-hidden="true"></span>
  </span>`}function Y(e){return e.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;")}function st(){const e=window;e.__bpLogoFail||(e.__bpLogoFail=s=>{const t=s.closest("[data-fallbacks]");if(!t){s.hidden=!0;return}const a=(t.dataset.fallbacks||"").split("|").filter(Boolean);if(a.length){const o=a.shift();t.dataset.fallbacks=a.join("|"),s.src=o;return}s.hidden=!0;const n=t.querySelector(".tok-logo-fallback");n&&(n.hidden=!1)})}const tt={home:"Coins",portfolio:"Portfolio",fork:"Fork bag",gas:"Gas",validators:"Validators",blocks:"Blocks",bridge:"Bridge",leagues:"Leagues",mint:"Mint",stables:"Stables",trends:"Trends",activity:"Activity",locked:"Locked",liquidity:"Liquidity",bubbles:"Bubbles",token:"Token"},at={coins:"home",home:"home",portfolio:"portfolio",bags:"portfolio",fork:"fork",forked:"fork",airdrop:"fork",gas:"gas",validators:"validators",blocks:"blocks",bridge:"bridge",leagues:"leagues",mint:"mint",stables:"stables",trends:"trends",activity:"activity",locked:"locked",liquidity:"liquidity",bubbles:"bubbles",token:"token"};function Xe(e=location.hash){const s=e.replace(/^#\/?/,""),[t,...a]=s.split(/[/?&]/),n=(t||"coins").toLowerCase();if(n==="token"){const o=(a[0]||"").toLowerCase();return{route:"token",tokenAddr:/^0x[a-f0-9]{40}$/.test(o)?o:null}}return{route:at[n]??"home",tokenAddr:null}}function Le(e,s){return e==="home"?"#coins":e==="token"&&s?`#token/${s.toLowerCase()}`:`#${e}`}const We=[{route:"blocks",label:"Blocks"},{route:"validators",label:"Validators"},{route:"bridge",label:"Bridge"},{route:"gas",label:"Gas"},{route:"activity",label:"Activity"},{route:"locked",label:"Locked"},{route:"leagues",label:"Leagues"},{route:"liquidity",label:"Liquidity"}],Ve=[{route:"home",label:"Coins"},{route:"stables",label:"Stables"},{route:"trends",label:"Trends"},{route:"bubbles",label:"Bubbles"},{route:"mint",label:"Mint"},{route:"fork",label:"Fork bag"}],je=[{href:"https://go.hex.com/",label:"HEX",external:!0},{href:"https://app.pulsex.com/",label:"PulseX",external:!0},{route:"portfolio",label:"Portfolio"}];function W(e,s){if(e.external&&e.href)return`<a href="${e.href}" rel="noopener noreferrer">${e.label}</a>`;const t=e.route||"home",a=t==="home"?"#coins":`#${t}`;return`<a class="${(s===t?" is-on":"").trim()}" href="${a}" data-route="${t}">${e.label}</a>`}function z(e,s,t,a){const n=s.some(o=>o.route&&o.route===t);return`<div class="nav-drop${n?" has-on":""}" data-drop="${a}">
    <button type="button" class="nav-drop-btn${n?" is-on":""}" data-drop-toggle="${a}">${e} ▾</button>
    <div class="nav-drop-panel" role="menu">${s.map(o=>W(o,t)).join("")}</div>
  </div>`}function nt(e){return`
    ${z("Stats",We,e,"stats")}
    ${z("Coins",Ve,e,"coins")}
    ${z("Apps",je,e,"apps")}
    <a href="#portfolio" data-route="portfolio" class="${e==="portfolio"?"is-on":""}">Portfolio</a>
    <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy</a>
    <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
    <button type="button" class="nav-item" id="menu-toggle" title="Full suite">Menu</button>
  `}function rt(e){return[{route:"home",label:"Coins"},{route:"portfolio",label:"Portfolio"},{route:"fork",label:"Fork"},{route:"gas",label:"Gas"},{route:"validators",label:"Validators"},{route:"mint",label:"Mint"},{route:"bridge",label:"Bridge"},{route:"leagues",label:"Leagues"},{href:"https://app.pulsex.com/",label:"Swap",external:!0}].map(t=>{if(t.external&&t.href)return`<a class="btn" href="${t.href}" rel="noopener noreferrer">${t.label}</a>`;const a=t.route||"home",n=a==="home"?"#coins":`#${a}`;return`<a class="btn${e===a?" is-on":""}" href="${n}" data-route="${a}">${t.label}</a>`}).join("")}function ot(e){return`<div class="suite-menu card" id="suite-menu" hidden>
    <div class="suite-cols">
      <div>
        <h3>Stats</h3>
        ${We.map(s=>W(s,e)).join("")}
      </div>
      <div>
        <h3>Coins</h3>
        ${Ve.map(s=>W(s,e)).join("")}
      </div>
      <div>
        <h3>Apps</h3>
        ${je.map(s=>W(s,e)).join("")}
        <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy PLS</a>
        <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
        <button type="button" class="suite-rpc" id="rpc-toggle" title="Custom RPC">Custom RPC</button>
      </div>
    </div>
  </div>`}function S(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function _e(e){return`
    <div class="rpc-panel card" id="rpc-panel">
      <div class="rpc-head">
        <strong>Custom RPC</strong>
        <span class="muted">Saved in this browser only · PulseChain ${te}</span>
      </div>
      <form class="rpc-form" id="rpc-form">
        <input id="rpc-url" type="url" spellcheck="false" placeholder="${D}" value="${S(e.rpcDraft)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${e.rpcBusy?"disabled":""}>Save</button>
        <button class="btn" type="button" id="rpc-test" ${e.rpcBusy?"disabled":""}>Test</button>
        <button class="btn" type="button" id="rpc-reset" ${e.rpcBusy?"disabled":""}>Default</button>
      </form>
      <p class="muted tight">Active: ${S(w())}</p>
      ${e.rpcMsg?`<p class="status${/^(OK|Saved|Reset)/.test(e.rpcMsg)?"":" error"}">${S(e.rpcMsg)}</p>`:""}
    </div>
  `}function Ge(e){const s=document.querySelector("#rpc-url");s?.addEventListener("input",()=>{e.setDraft(s.value)}),document.querySelector("#rpc-form")?.addEventListener("submit",t=>{t.preventDefault();const a=document.querySelector("#rpc-url");try{qe(a?.value||""),e.setDraft(w()),e.setMsg(`Saved · ${w()}`)}catch(n){e.setMsg(n instanceof Error?n.message:"Save failed")}e.repaint()}),document.querySelector("#rpc-test")?.addEventListener("click",()=>{(async()=>{const a=(document.querySelector("#rpc-url")?.value||e.getDraft()||D).trim()||D;e.setBusy(!0),e.setMsg("Probing…"),e.repaint();const n=await $s(a);e.setBusy(!1),n.ok?n.chainId!==te?e.setMsg(`OK but chainId ${n.chainId} (expected ${te})`):e.setMsg(`OK · chainId ${n.chainId}`):e.setMsg(n.error||"Probe failed"),e.repaint()})()}),document.querySelector("#rpc-reset")?.addEventListener("click",()=>{ks(),e.setDraft(D),e.setMsg(`Reset to ${D}`),e.repaint()})}const ct={"0xa1077a294dde1b09bb078844df40758a5d0f9a27":.8759,"0x95b303987a60c71504d99aa1b13b4da07b0790ab":.8633,"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":0,"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":.0312,"0x57fde0a71132198bbec939b98976993d8d89d225":.0854};function it(e){return ct[e.toLowerCase()]??0}function Ke(e,s,t){if(s==null||!Number.isFinite(s))return null;if(t)return s;const a=it(e);return!(a>0)||a>=1?s:s*(1-a)}function Ce(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function Ye(e){return e==null||!Number.isFinite(e)||e===0?"":e>0?"up":"down"}function ze(e,s){return e?s==="m5"?e.change.m5??null:s==="h1"?e.change.h1??e.change.h6??null:e.change.h24??null:null}function Se(e){return e==null||!Number.isFinite(e)?"—":e>=1e3?`${(e/1e3).toFixed(e>=1e4?0:2)}K`.replace(/\.00K/,"K"):String(Math.round(e))}function Qe(e,s){return e==null||!(e>0)?"—":`${(e/s).toFixed(3).replace(/\.?0+$/,"")}x Sac`}function R(e,s){return e.byAddr.get(s.toLowerCase())}function Je(e,s,t){return A(s,t,e?.logoUrl,"tok-logo-lg",e?.logoKey)}function Ze(e,s){if(!e?.priceUsd||!(e.priceUsd>0))return null;const t=s??e.fdv;return t==null||!(t>0)?null:t/e.priceUsd}function lt(e,s){const t=R(e,h)?.priceUsd??null,a=s?.priceUsd??null;if(t==null||a==null||!(t>0)||!(a>0))return{pls:null,ratio:""};const n=a/t,o=n>=1?`1:${n.toFixed(n>=100?0:2)}`:`${n.toPrecision(3)} PLS`;return{pls:n,ratio:o}}function es(e){return`<a class="gp-chart-btn" href="${p.dexChart(e)}" rel="noopener noreferrer" title="Open chart" data-chart="1" aria-label="Open chart">↗</a>`}function dt(e,s){return s.map(t=>`<button type="button" class="tf${e===t.id?" is-on":""}" data-window="${t.id}">${t.label}</button>`).join("")}function ut(e){return R(e,h)?.priceUsd??null}function U(e,s,t=2){return Ie(s,ut(e),e.showUsd,t)}function ft(e){const s=R(e,h),t=ze(s,e.window),a=s?.marketCap??s?.fdv??null,n=Ke(h,a,e.includeOa),o=Ze(s,a),c=e.showUsd?b(s?.priceUsd??null,6):"1 PLS";return`<div class="gp-pls">
    <a class="gp-pls-hit" href="#token/${h}" data-route="token" data-token="${h}">
      <div class="gp-token">
        ${Je(s,h,"PLS")}
        <div>
          <div class="sym">PLS</div>
          <div class="name">Pulse</div>
        </div>
      </div>
      <div class="usdOuter">
        <div class="px">${c}</div>
        <div class="sac">${Qe(s?.priceUsd??null,e.sacUsd)}</div>
      </div>
      <div class="${Ye(t)} big">${P(t)}</div>
      <div class="gp-stat">
        <span>Market Cap${e.includeOa?"":" · ex OA"}</span>
        <strong>${U(e,n)}</strong>
      </div>
      <div class="gp-stat">
        <span>Supply</span>
        <strong>${g(o)}</strong>
      </div>
    </a>
    ${es(h)}
  </div>`}function Q(e,s,t,a,n){const o=R(e,s),c=ze(o,e.window),l=o?.marketCap??o?.fdv??null,i=Ke(s,l,e.includeOa),u=Ze(o,l),{pls:d,ratio:m}=lt(e,o),L=(n?.hex?R(e,ue):void 0)?.priceUsd??null,M=L!=null&&o?.priceUsd!=null&&o.priceUsd>0?`1:${(L/o.priceUsd).toFixed(2)}`:"";let I="";n?.hex?I=`<div class="gp-price-meta">${d!=null?`${g(d)} PLS`:"—"} · <span class="ehex">incl. eHEX: ${U(e,L)}</span></div>`:t==="PLSX"?I=`<div class="gp-price-meta">${d!=null?`${g(d)} PLS${m?` (${m})`:""}`:"—"} · ${Qe(o?.priceUsd??null,e.sacUsd)}</div>`:I=`<div class="gp-price-meta">${d!=null?`${g(d)} PLS`:"—"}</div>`;const is=n?.hex?`<div class="gp-liq">eHEX: ${U(e,L)}${M?` (${M})`:""} · Liquidity: ${U(e,o?.liquidityUsd??null)}</div>`:`<div class="gp-liq">Liquidity: ${U(e,o?.liquidityUsd??null)}</div>`,ls=e.showUsd?b(o?.priceUsd??null):d!=null?`${g(d)} PLS`:"—";return`<div class="gp-major">
    <div class="gp-major-top">
      <a class="gp-token" href="#token/${s}" data-route="token" data-token="${s}">
        ${Je(o,s,t)}
        <div>
          <div class="sym">${Ce(t)}</div>
          ${a&&a.toUpperCase()!==t.toUpperCase()?`<div class="name">${Ce(a)}</div>`:""}
        </div>
      </a>
      ${es(s)}
    </div>
    <a class="gp-major-body" href="#token/${s}" data-route="token" data-token="${s}">
      <div class="gp-price-row">
        <div>
          <div class="px">${ls}</div>
          ${I}
        </div>
        <div class="${Ye(c)} big">${P(c)}</div>
      </div>
      <div class="gp-flow">
        <div><span>Sells</span><strong>${Se(o?.sells24h)}</strong></div>
        <div class="vol"><span>Volume</span><strong>${U(e,o?.volumeUsd??null)}</strong></div>
        <div><span>Buys</span><strong>${Se(o?.buys24h)}</strong></div>
      </div>
      <div class="gp-stats">
        <div><span>Market Cap${e.includeOa?"":" · ex OA"}</span><strong>${U(e,i)}</strong></div>
        <div><span>Supply</span><strong>${g(u)}</strong></div>
      </div>
      ${is}
    </a>
  </div>`}function pt(e){return`<div class="gp-majors">
    ${Q(e,j,"PLSX","PulseX")}
    ${Q(e,_,"INC","Incentive")}
    ${Q(e,y,"HEX","HEX",{hex:!0})}
  </div>`}function bt(e,s,t){return`<div class="gp-home">
    <div class="tf-row">
      <div class="tf-pills" aria-label="Timeframe">${dt(e.window,s)}</div>
    </div>
    ${ft(e)}
    ${pt(e)}
    <div class="gp-actions">${t}</div>
  </div>`}const mt=1e-4,ht=[{id:"m5",label:"5m"},{id:"h1",label:"1h"},{id:"h24",label:"24h"},{id:"d7",label:"7d"},{id:"d30",label:"30d"}];function ss(e,s){const t=e.change.h24,a=t==null||!Number.isFinite(t)||t===0?"":t>0?"up":"down",n=s?.showUsd!==!1,o=Ie(e.priceUsd,s?.plsUsd??null,n);return`<a class="coin-tile" href="#token/${e.address}" data-route="token" data-token="${e.address}" title="${S(e.name)} · ${e.address}">
    ${A(e.address,e.symbol,e.logoUrl,"tok-logo-tile",e.logoKey)}
    <div class="coin-tile-meta">
      <div class="sym">${S(e.symbol)}</div>
      <div class="tile-px">${o}</div>
      <div class="${a}">${P(t)}</div>
    </div>
  </a>`}function gt(e){const s={popular:[],wrapped:[],bridged:[],memecoins:[],stables:[],perpetuals:[],forked:[]},t=new Set([j,_,y].map(n=>n.toLowerCase()));for(const n of e){if(n.address===h){s.wrapped.push(n);continue}t.has(n.address)||s[n.section].push(n)}return["popular","wrapped","bridged","memecoins","stables","perpetuals","forked"].map(n=>({id:n,rows:s[n]})).filter(n=>n.rows.length>0)}function yt(e){const s=e.byAddr.get(h)?.priceUsd??null,a=gt(e.tokens).map(i=>`<section class="section" id="sec-${i.id}">
        <div class="section-head">
          <h2>${J[i.id]}</h2>
        </div>
        <div class="board board-tiles">${i.rows.map(u=>ss(u,{showUsd:e.showUsd,plsUsd:s})).join("")}</div>
      </section>`).join(""),n=e.includeOa?"Exclude OA":"Include OA",o=e.showUsd?"Show in PLS":"Show in USD",c=`
    <button type="button" class="btn${e.includeOa?" is-on":""}" id="include-oa" title="Origin Address in market caps">${n}</button>
    <button type="button" class="btn${e.showUsd?"":" is-on"}" id="show-usd" title="Toggle USD vs PLS amounts">${o}</button>
    <button type="button" class="btn" id="show-coins">Show coins</button>
  `,l=bt({byAddr:e.byAddr,window:e.window,includeOa:e.includeOa,showUsd:e.showUsd,sacUsd:mt},ht,c);e.host.innerHTML=`
    ${l}
    <div class="toolbar" id="coins"></div>
    ${a||`<div class="card">${e.tokens.length?"No coins match that search.":"Waiting for coin board…"}</div>`}
  `}function vt(e){const s=n=>e.byAddr.get(n.toLowerCase()),t=e.bag;let a="";if(t){const n=(s(h)?.priceUsd||0)*t.pls,o=t.tokens.map(c=>{const l=s(c.address)?.priceUsd??null,i=l!=null?l*c.balance:null;return`<tr>
          <td><a href="${p.dexChart(c.address)}" rel="noopener noreferrer">${S(c.symbol)}</a>
            <div class="name">${S(c.name)}</div></td>
          <td class="num">${g(c.balance)}</td>
          <td class="num">${b(l)}</td>
          <td class="num">${b(i)}</td>
        </tr>`}).join("");a=`
      <div class="bag-summary card">
        <div><span class="muted">Wallet</span><strong><a href="${p.scanAddress(t.address)}" rel="noopener noreferrer">${B(t.address)}</a></strong></div>
        <div><span class="muted">PLS (${t.plsSource})</span><strong>${g(t.pls)}</strong> <span class="muted">${b(n)}</span></div>
        <div><span class="muted">Tokens</span><strong>${t.tokens.length}</strong></div>
      </div>
      ${t.rpcError?`<p class="status error">RPC PLS failed (${S(t.rpcError)}) — used Blockscout fallback.</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Token</th><th class="num">Balance</th><th class="num">Price</th><th class="num">Value</th></tr></thead>
          <tbody>
            <tr>
              <td>PLS<div class="name">Native</div></td>
              <td class="num">${g(t.pls)}</td>
              <td class="num">${b(s(h)?.priceUsd??null)}</td>
              <td class="num">${b(n)}</td>
            </tr>
            ${o||'<tr><td colspan="4" class="muted">No PRC-20 balances returned.</td></tr>'}
          </tbody>
        </table>
      </div>`}e.host.innerHTML=`
    <section class="portfolio">
      <h2>Check your bags</h2>
      <p class="muted">Paste a PulseChain address. PLS reads your RPC; token list from Blockscout. Prices from the coin board when known.
        Want the state-fork airdrop face? <a href="#fork" data-route="fork">Fork bag</a>.</p>
      ${_e(e.rpc)}
      <form class="bag-form" id="bag-form">
        <input id="bag-addr" type="text" spellcheck="false" placeholder="0x…" value="${S(e.bagAddr)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${e.bagLoading?"disabled":""}>${e.bagLoading?"Reading…":"Check bags"}</button>
      </form>
      ${e.bagError?`<p class="status error">${S(e.bagError)}</p>`:""}
      ${a}
    </section>
  `,Ge({getDraft:()=>e.rpc.rpcDraft,setDraft:n=>e.onRpcChange({rpcDraft:n}),setMsg:n=>e.onRpcChange({rpcMsg:n}),setBusy:n=>e.onRpcChange({rpcBusy:n}),getBusy:()=>e.rpc.rpcBusy,repaint:e.repaint}),document.querySelector("#bag-form")?.addEventListener("submit",n=>{n.preventDefault();const o=document.querySelector("#bag-addr");e.onCheck(o?.value||"")})}function f(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function v(e,s){return`<header class="suite-head">
    <h2>${f(e)}</h2>
    <p class="muted">${f(s)}</p>
  </header>`}function T(e){return`<div class="suite-links">${e.map(s=>`<a class="suite-link card" href="${s.href}" rel="noopener noreferrer">
        <strong>${f(s.label)}</strong>
        ${s.note?`<span class="muted">${f(s.note)}</span>`:""}
        <span class="ext">↗</span>
      </a>`).join("")}</div>`}function xe(e){return Number.isFinite(e)?e>=1e3?`${(e/1e3).toFixed(2)}k gwei`:e>=1?`${e.toFixed(2)} gwei`:`${e.toPrecision(3)} gwei`:"—"}function kt(e,s,t,a,n){const o=e?.pulse,c=e?.eth,l=o&&a!=null&&Number.isFinite(a)?o.transferNative*a:null,i=c&&n!=null&&Number.isFinite(n)?c.transferNative*n:null,u=l!=null&&i!=null&&l>0&&Number.isFinite(l)&&Number.isFinite(i)?i/l:null,d=u!=null?`${u.toFixed(0)}× cheaper in USD (simple transfer)`:e?.cheaperFactor!=null&&Number.isFinite(e.cheaperFactor)?`gwei ratio ${e.cheaperFactor.toFixed(2)}× (use USD row — Pulse gwei scale differs)`:"—";return`
    <section class="suite">
      ${v("Gas compare","Live PulseChain vs Ethereum gas — same job as old GoPulse /gas.")}
      ${t?`<p class="status error">${f(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">PulseChain</span>
          <strong>${s?"…":xe(o?.gasPriceGwei??NaN)}</strong>
          <span class="muted">21k ≈ ${s?"…":g(o?.transferNative??null)} PLS · ${b(l)}</span>
          ${o?.error?`<span class="status error">${f(o.error)}</span>`:""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Ethereum</span>
          <strong>${s?"…":xe(c?.gasPriceGwei??NaN)}</strong>
          <span class="muted">21k ≈ ${s?"…":g(c?.transferNative??null)} ETH · ${b(i)}</span>
          ${c?.error?`<span class="status error">${f(c.error)}</span>`:""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Compare</span>
          <strong>${s?"…":d}</strong>
          <span class="muted">Tip block ${e?.tipBlock!=null?e.tipBlock.toLocaleString():"—"}</span>
        </article>
      </div>
      <p class="muted tight">Pulse uses your custom RPC. ETH reads publicnode. USD uses WPLS + WETH board prices when known.</p>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh gas</button>
    </section>`}function $t(e,s,t){const a=e?.timestamp!=null?`${Math.max(0,Math.floor(Date.now()/1e3-e.timestamp))}s ago`:"—";return`
    <section class="suite">
      ${v("Validators","Network tip + where people run validators worldwide. No fake globe — live RPC + official launch pads.")}
      ${t?`<p class="status error">${f(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Latest block</span>
          <strong>${s?"…":e?.blockNumber?e.blockNumber.toLocaleString():"—"}</strong>
          <span class="muted">${a}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Peers (RPC)</span>
          <strong>${s?"…":e?.peerCount!=null?e.peerCount.toLocaleString():"—"}</strong>
          <span class="muted">${e?.clientVersion?f(e.clientVersion):"client unknown"}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Block gas</span>
          <strong>${s?"…":e?.gasUsed!=null?e.gasUsed.toLocaleString():"—"}</strong>
          <span class="muted">limit ${e?.gasLimit!=null?e.gasLimit.toLocaleString():"—"}</span>
        </article>
      </div>
      ${T([{href:p.launchpad,label:"Official staking launchpad",note:"launchpad.pulsechain.com — deposit & validator onboarding"},{href:p.validatorsStore,label:"ValidatorStore",note:"Hosted validators worldwide"},{href:p.graffiti,label:"Graffiti leaderboard",note:"What validators are painting on blocks"},{href:p.docsValidators,label:"Run a node (official compose)",note:"pulsechain-mainnet GitLab"}])}
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh tip</button>
    </section>`}function wt(e,s,t){const a=e?.blockNumber!=null&&e.blockNumber>0?p.scanBlock(e.blockNumber):p.scan;return`
    <section class="suite">
      ${v("Blocks","Live tip from your RPC — open Scan for history.")}
      ${t?`<p class="status error">${f(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Block</span>
          <strong>${s?"…":e?.blockNumber?.toLocaleString()||"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Tx in tip</span>
          <strong>${s?"…":e?.txCount!=null?String(e.txCount):"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">RPC</span>
          <strong class="small-strong">${f(e?.rpcUrl||"—")}</strong>
        </article>
      </div>
      <p><a class="btn btn-accent" href="${a}" rel="noopener noreferrer">Open on Scan ↗</a>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh</button></p>
    </section>`}function Lt(e){const{addr:s,bag:t,loading:a,error:n,byAddr:o}=e,c=Z.map(d=>{const m=t?.tokens.find(M=>M.address===d.address.toLowerCase()),C=o.get(d.address.toLowerCase())?.priceUsd??null,L=m&&C!=null?m.balance*C:null;return{...d,bal:m?.balance??null,usd:L}}),l=t?.tokens.filter(d=>hs(d.address)&&!Z.some(m=>m.address.toLowerCase()===d.address))||[],i=c.map(d=>{const m=o.get(d.address.toLowerCase());return`<tr>
        <td><div class="chip-id">${A(d.address,d.symbol,m?.logoUrl,"",m?.logoKey)}<div>
          <a href="#token/${d.address}" data-route="token" data-token="${d.address}">${f(d.symbol)}</a>
          ${d.name.toUpperCase()===d.symbol.toUpperCase()?"":`<div class="name">${f(d.name)}</div>`}</div></div></td>
        <td class="num">${d.bal==null?t?"0":"—":g(d.bal)}</td>
        <td class="num">${b(d.usd)}</td>
        <td><a class="btn" href="${p.scanToken(d.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`}).join(""),u=l.map(d=>{const m=o.get(d.address)?.priceUsd??null,C=m!=null?m*d.balance:null;return`<tr>
        <td>${f(d.symbol)}<div class="name">${f(d.name)}</div></td>
        <td class="num">${g(d.balance)}</td>
        <td class="num">${b(C)}</td>
        <td><a class="btn" href="${p.scanToken(d.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`}).join("");return`
    <section class="suite">
      ${v("Fork bag / airdrops","PulseChain copied Ethereum state at launch. Paste an address to see classic forked bags (pDAI, pWETH, pWBTC, pUSDC, pUSDT).")}
      <form class="bag-form" id="fork-form">
        <input id="fork-addr" type="text" spellcheck="false" placeholder="0x…" value="${f(s)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${a?"disabled":""}>${a?"Reading…":"Check fork bag"}</button>
      </form>
      ${n?`<p class="status error">${f(n)}</p>`:""}
      ${t?`<p class="muted">Wallet <a href="${p.scanAddress(t.address)}" rel="noopener noreferrer">${B(t.address)}</a>
             · native PLS ${g(t.pls)}</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Fork token</th><th class="num">Balance</th><th class="num">Value</th><th></th></tr></thead>
          <tbody>${i}${u}</tbody>
        </table>
      </div>
      <p class="muted tight">These are state-fork copies — not bridge deposits. Bridged assets live under Bridge / Bridged on Coins.</p>
    </section>`}function Ct(){return`
    <section class="suite">
      ${v("Mint / launch a coin","Old GoPulse had a mint face. BroPulse opens battle-tested launchers — we do not run a fake mint contract.")}
      ${T([{href:p.mintPortal,label:"PulseX tokens portal",note:"Create / manage pairs the PulseX way"},{href:p.mintPulseX,label:"Add liquidity on PulseX",note:"Often the next step after a new PRC-20"},{href:p.scan,label:"Verify on Scan",note:"Publish source after deploy"}])}
      <p class="muted tight">Deploying a token still needs your wallet + a factory you trust. Not financial advice.</p>
    </section>`}function St(e){const s=e.filter(a=>a.section==="bridged").slice(0,24),t=s.map(a=>`<a class="chip" href="#token/${a.address}" data-route="token" data-token="${a.address}">
        <div class="chip-top"><div class="chip-id">${A(a.address,a.symbol,a.logoUrl,"",a.logoKey)}<div><div class="sym">${f(a.symbol)}</div></div></div>
        <div class="${(a.change.h24||0)>0?"up":(a.change.h24||0)<0?"down":""}">${P(a.change.h24)}</div></div>
        <div class="px">${b(a.priceUsd)}</div>
      </a>`).join("");return`
    <section class="suite">
      ${v("Bridge","Move value onto Pulse — official bridge — plus live bridged coin quotes from the board.")}
      ${T([{href:p.buy,label:"Official PulseChain bridge",note:"bridge.pulsechain.com"},{href:p.liberty,label:"Liberty / current gopulse.com",note:"Post-sale on-ramp face (not the old suite)"}])}
      <div class="section-head"><h3>Bridged on the board</h3><span class="muted">${s.length}</span></div>
      <div class="board">${t||'<div class="card muted">No bridged quotes yet — hit Refresh.</div>'}</div>
    </section>`}function xt(e){const{snap:s,loading:t,cores:a,active:n,logoOf:o}=e,c=a.map(u=>`<button type="button" class="btn league-tab${u.address.toLowerCase()===n.toLowerCase()?" is-on":""}" data-league="${u.address}">
        ${A(u.address,u.symbol,o?.(u.address)??null,"tok-logo-sm",u.address)}
        <span>${f(u.symbol)}</span>
      </button>`).join(""),l=(s?.buckets||[]).map(u=>`<article class="card suite-stat">
        <span class="muted">${f(u.name)} · ≥ ${b(u.minUsd)}</span>
        <strong>${t?"…":u.count}</strong>
      </article>`).join(""),i=(s?.holders||[]).slice(0,25).map((u,d)=>`<tr>
        <td class="num">${d+1}</td>
        <td><a href="${p.scanAddress(u.address)}" rel="noopener noreferrer">${B(u.address)}</a></td>
        <td class="num">${g(u.balance)}</td>
        <td class="num">${b(u.usd)}</td>
      </tr>`).join("");return`
    <section class="suite">
      ${v("Leagues","Sea-creature buckets from Scan top holders + board price (sample of top 50 — not the full holder set).")}
      <div class="gp-actions">${c}</div>
      ${s?.error?`<p class="status error">${f(s.error)}</p>`:""}
      <div class="suite-grid">${l}</div>
      <div class="table-wrap card">
        <table>
          <thead><tr><th>#</th><th>Holder</th><th class="num">Balance</th><th class="num">USD</th></tr></thead>
          <tbody>${t?'<tr><td colspan="4" class="muted">Loading holders…</td></tr>':i||'<tr><td colspan="4" class="muted">No holders returned.</td></tr>'}</tbody>
        </table>
      </div>
      <p class="muted tight">${s?`${f(s.symbol)} · top ${s.holders.length} · ${b(s.priceUsd)}`:""}</p>
      <button type="button" class="btn" id="suite-refresh" ${t?"disabled":""}>Refresh leagues</button>
    </section>`}function At(e,s){if(!s)return`<section class="suite">${v("Token","Paste or open a token from the board.")}</section>`;if(!e)return`
      <section class="suite">
        ${v("Token",s)}
        <p class="muted">Not on the live board yet — open Scan / DexScreener.</p>
        ${T([{href:p.scanToken(s),label:"Scan token",note:s},{href:p.dexChart(s),label:"DexScreener chart",note:"PulseChain pair"}])}
        <p><a class="btn" href="#coins" data-route="home">Back to Coins</a></p>
      </section>`;const t=e.change.h24;return`
    <section class="suite">
      <header class="suite-head token-head">
        ${A(e.address,e.symbol,e.logoUrl,"tok-logo-xl",e.logoKey)}
        <div>
          <h2>${f(e.symbol)}</h2>
          ${e.name.toUpperCase()===e.symbol.toUpperCase()?"":`<p class="muted">${f(e.name)}</p>`}
        </div>
      </header>
      <div class="suite-grid">
        <article class="card suite-stat"><span class="muted">Price</span><strong>${b(e.priceUsd,6)}</strong><span class="${(t||0)>0?"up":(t||0)<0?"down":""}">${P(t)}</span></article>
        <article class="card suite-stat"><span class="muted">Liquidity</span><strong>${b(e.liquidityUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Volume 24h</span><strong>${b(e.volumeUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Market cap</span><strong>${b(e.marketCap??e.fdv)}</strong></article>
        <article class="card suite-stat"><span class="muted">Buys / sells</span><strong>${e.buys24h??"—"} / ${e.sells24h??"—"}</strong></article>
        <article class="card suite-stat"><span class="muted">Section</span><strong>${f(e.section)}</strong></article>
      </div>
      ${T([{href:p.dexChart(e.address),label:"Chart on DexScreener",note:"Candles + trades"},{href:p.scanToken(e.address),label:"Token on Scan",note:"Holders · contract"},{href:p.swap,label:"Trade on PulseX",note:"Swap"}])}
      <p class="muted tight">${f(e.address)}</p>
      <p><a class="btn" href="#coins" data-route="home">Back to Coins</a>
      <a class="btn" href="#leagues" data-route="leagues">Leagues</a></p>
    </section>`}function Pt(e,s,t){const n=t.filter(o=>o.section===s).map(o=>`<a class="chip" href="#token/${o.address}" data-route="token" data-token="${o.address}">
        <div class="chip-top"><div class="chip-id">${A(o.address,o.symbol,o.logoUrl,"",o.logoKey)}<div><div class="sym">${f(o.symbol)}</div>${o.name.toUpperCase()===o.symbol.toUpperCase()?"":`<div class="name">${f(o.name)}</div>`}</div></div>
        <div class="${(o.change.h24||0)>0?"up":(o.change.h24||0)<0?"down":""}">${P(o.change.h24)}</div></div>
        <div class="px">${b(o.priceUsd)}</div>
        <div class="row"><span>Vol ${b(o.volumeUsd)}</span><span>Liq ${b(o.liquidityUsd)}</span></div>
      </a>`).join("");return`
    <section class="suite">
      ${v(tt[e],J[s])}
      <div class="board">${n||`<div class="card muted">Nothing in ${J[s]} yet.</div>`}</div>
    </section>`}function Ut(e){const t=[...e].filter(a=>a.change.h24!=null&&Number.isFinite(a.change.h24)).sort((a,n)=>Math.abs(n.change.h24||0)-Math.abs(a.change.h24||0)).slice(0,30).map(a=>`<a class="chip" href="#token/${a.address}" data-route="token" data-token="${a.address}">
        <div class="chip-top"><div class="chip-id">${A(a.address,a.symbol,a.logoUrl,"",a.logoKey)}<div><div class="sym">${f(a.symbol)}</div></div></div>
        <div class="${(a.change.h24||0)>=0?"up":"down"}">${P(a.change.h24)}</div></div>
        <div class="px">${b(a.priceUsd)}</div>
        <div class="row"><span>Vol ${b(a.volumeUsd)}</span></div>
      </a>`).join("");return`
    <section class="suite">
      ${v("Trends","Biggest |24h| movers on the live board.")}
      <div class="board">${t||'<div class="card muted">Waiting on quotes…</div>'}</div>
    </section>`}function Et(e,s){const t=(e?.blocks||[]).map(a=>{const n=a.timestamp>0?`${Math.max(0,Math.floor(Date.now()/1e3-a.timestamp))}s`:"—";return`<tr>
        <td><a href="${p.scanBlock(a.number)}" rel="noopener noreferrer">${a.number.toLocaleString()}</a></td>
        <td class="num">${a.txCount}</td>
        <td class="num">${a.gasUsed.toLocaleString()}</td>
        <td class="num">${n}</td>
        <td class="muted">${a.miner?B(a.miner):"—"}</td>
      </tr>`}).join("");return`
    <section class="suite">
      ${v("Activity","Latest blocks from your RPC — tx count, gas used, proposer. Same job as old GoPulse /activity (table, not fancy charts yet).")}
      ${e?.error?`<p class="status error">${f(e.error)}</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Block</th><th class="num">Txs</th><th class="num">Gas used</th><th class="num">Age</th><th>Miner</th></tr></thead>
          <tbody>${s?'<tr><td colspan="5" class="muted">Loading…</td></tr>':t||'<tr><td colspan="5" class="muted">No blocks.</td></tr>'}</tbody>
        </table>
      </div>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh activity</button>
      <a class="btn" href="${p.scan}" rel="noopener noreferrer">Open Scan ↗</a>
    </section>`}function Dt(e,s,t){const a=e?.lockedHearts!=null&&t!=null?e.lockedHearts*t:null;return`
    <section class="suite">
      ${v("Locked","pHEX hearts locked in stakes — live from your RPC (HEX.globals). Other protocols stay on Scan / HEX app.")}
      ${e?.error?`<p class="status error">${f(e.error)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">HEX day</span>
          <strong>${s?"…":e?.currentDay!=null?e.currentDay.toLocaleString():"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Locked HEX</span>
          <strong>${s?"…":g(e?.lockedHearts??null)}</strong>
          <span class="muted">${b(a)}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Contract</span>
          <strong class="small-strong"><a href="${p.scanToken(y)}" rel="noopener noreferrer">${B(y)}</a></strong>
        </article>
      </div>
      ${T([{href:p.hex,label:"HEX stakes app",note:"go.hex.com"},{href:p.scanToken(y),label:"pHEX on Scan",note:"Contract + holders"}])}
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh locked</button>
    </section>`}function Tt(e){const s=e.filter(n=>(n.liquidityUsd||0)>0||(n.marketCap||0)>0).slice(0,40),t=Math.max(1,...s.map(n=>n.liquidityUsd||n.marketCap||1)),a=s.map((n,o)=>{const c=n.liquidityUsd||n.marketCap||1,l=28+Math.sqrt(c/t)*72,i=o%8*12+4,u=Math.floor(o/8)*18+8,d=n.change.h24;return`<a class="bubble ${d==null||!Number.isFinite(d)||d===0?"flat":d>0?"up":"down"}" href="#token/${n.address}" data-route="token" data-token="${n.address}"
        style="width:${l}px;height:${l}px;left:${i}%;top:${u}%"
        title="${f(n.symbol)} · liq ${b(n.liquidityUsd)} · ${P(d)}">
        ${A(n.address,n.symbol,n.logoUrl,"tok-logo-bubble",n.logoKey)}
        <span class="bubble-pct">${P(d)}</span>
      </a>`}).join("");return`
    <section class="suite">
      ${v("Bubbles","Liquidity-sized bubbles from the live board — GoPulse had a sibling bubble face; this is our kit version.")}
      <div class="bubble-stage card">${a||'<p class="muted">Waiting on board quotes…</p>'}</div>
      <p class="muted tight">${s.length} coins · size ∝ liquidity · green/red = 24h</p>
    </section>`}function Bt(e,s){const t=a=>s.byAddr.get(a.toLowerCase());switch(s.route){case"gas":{const a=t(h)?.priceUsd??null,n=t("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2")?.priceUsd??t("0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c")?.priceUsd??null;e.innerHTML=kt(s.gas,s.gasLoading,s.gasError,a,n);break}case"validators":e.innerHTML=$t(s.tip,s.tipLoading,s.tipError);break;case"blocks":e.innerHTML=wt(s.tip,s.tipLoading,s.tipError);break;case"fork":e.innerHTML=Lt({addr:s.forkAddr,bag:s.forkBag,loading:s.forkLoading,error:s.forkError,byAddr:s.byAddr}),document.querySelector("#fork-form")?.addEventListener("submit",a=>{a.preventDefault();const n=document.querySelector("#fork-addr");s.onForkSubmit(n?.value||"")});break;case"mint":e.innerHTML=Ct();break;case"bridge":e.innerHTML=St(s.tokens);break;case"leagues":e.innerHTML=xt({snap:s.leagues,loading:s.leaguesLoading,cores:ne(),active:s.leagueAddr,logoOf:a=>t(a)?.logoUrl??null});break;case"token":e.innerHTML=At(s.tokenAddr&&t(s.tokenAddr)||null,s.tokenAddr);break;case"stables":e.innerHTML=Pt("stables","stables",s.tokens);break;case"trends":e.innerHTML=Ut(s.tokens);break;case"activity":e.innerHTML=Et(s.activity,s.activityLoading);break;case"locked":e.innerHTML=Dt(s.hexLocked,s.hexLockedLoading,t(y)?.priceUsd??null);break;case"liquidity":{const a=[...s.tokens].filter(n=>(n.liquidityUsd||0)>0).sort((n,o)=>(o.liquidityUsd||0)-(n.liquidityUsd||0)).slice(0,36);e.innerHTML=`
        <section class="suite">
          <header class="suite-head"><h2>Liquidity</h2>
          <p class="muted">Highest liquidity on the live board — open a chip for the token face.</p></header>
          <div class="board">${a.map(n=>ss(n)).join("")||'<div class="card muted">No quotes yet.</div>'}</div>
        </section>`;break}case"bubbles":e.innerHTML=Tt(s.tokens);break;default:s.paintHome()}document.querySelector("#suite-refresh")?.addEventListener("click",()=>{s.onSuiteRefresh()}),document.querySelectorAll("[data-league]").forEach(a=>{a.addEventListener("click",()=>{const n=a.dataset.league;n&&s.onLeaguePick(n)})})}const Ae=Xe(),Pe=xs(),r={route:Ae.route,tokenAddr:Ae.tokenAddr,tokens:Pe,byAddr:new Map(Pe.map(e=>[e.address,e])),q:"",window:"h24",includeOa:!1,showUsd:!0,status:"Loading live quotes…",error:null,loading:!0,bagAddr:"",bag:null,bagError:null,bagLoading:!1,forkAddr:"",forkBag:null,forkError:null,forkLoading:!1,rpcOpen:!1,rpcDraft:w(),rpcMsg:null,rpcBusy:!1,menuOpen:!1,dropOpen:null,gas:null,gasLoading:!1,gasError:null,tip:null,tipLoading:!1,tipError:null,activity:null,activityLoading:!1,hexLocked:null,hexLockedLoading:!1,leagueAddr:y,leagues:null,leaguesLoading:!1},re=document.querySelector("#app");if(!re)throw new Error("#app missing");function oe(e){return r.byAddr.get(e.toLowerCase())}function ts(){const e=r.q.trim().toLowerCase();return e?r.tokens.filter(s=>s.symbol.toLowerCase().includes(e)||s.name.toLowerCase().includes(e)||s.address.includes(e)):r.tokens}function k(){const e=document.querySelector("#status");e&&(e.className=`status${r.error?" error":""}`,e.textContent=r.error||r.status)}function as(){return A(h,"BP",oe(h)?.logoUrl,"tok-logo-brand",oe(h)?.logoKey)}function q(){const e=document.querySelector(".brand");e&&(e.innerHTML=`${as()}<span>BroPulse</span>`);const s=document.querySelector("#main-nav");s&&(s.innerHTML=nt(r.route));const t=document.querySelector("#mobile-nav");t&&(t.innerHTML=rt(r.route));const a=document.querySelector("#suite-menu-host");if(a){a.innerHTML=ot(r.route);const n=document.querySelector("#suite-menu");n&&(n.hidden=!r.menuOpen)}document.querySelectorAll(".nav-drop").forEach(n=>{n.classList.toggle("is-open",r.dropOpen===n.dataset.drop)})}function H(){const e=document.querySelector("#view");e&&yt({host:e,tokens:ts(),byAddr:r.byAddr,window:r.window,includeOa:r.includeOa,showUsd:r.showUsd})}function V(){const e=document.querySelector("#view");e&&vt({host:e,bag:r.bag,bagAddr:r.bagAddr,bagError:r.bagError,bagLoading:r.bagLoading,byAddr:r.byAddr,rpc:{rpcDraft:r.rpcDraft,rpcMsg:r.rpcMsg,rpcBusy:r.rpcBusy},onCheck:s=>{r.bagAddr=s,Nt()},onRpcChange:s=>{s.rpcDraft!=null&&(r.rpcDraft=s.rpcDraft),s.rpcMsg!==void 0&&(r.rpcMsg=s.rpcMsg),s.rpcBusy!=null&&(r.rpcBusy=s.rpcBusy)},repaint:()=>E()})}function $(){const e=document.querySelector("#view");e&&Bt(e,{route:r.route,tokenAddr:r.tokenAddr,tokens:ts(),byAddr:r.byAddr,gas:r.gas,gasLoading:r.gasLoading,gasError:r.gasError,tip:r.tip,tipLoading:r.tipLoading,tipError:r.tipError,forkAddr:r.forkAddr,forkBag:r.forkBag,forkLoading:r.forkLoading,forkError:r.forkError,leagues:r.leagues,leaguesLoading:r.leaguesLoading,leagueAddr:r.leagueAddr,activity:r.activity,activityLoading:r.activityLoading,hexLocked:r.hexLocked,hexLockedLoading:r.hexLockedLoading,paintHome:H,onForkSubmit:s=>{r.forkAddr=s,qt()},onLeaguePick:s=>{r.leagueAddr=s,r.leagues=null,de(!0)},onSuiteRefresh:()=>{r.route==="gas"?ns():r.route==="validators"||r.route==="blocks"?rs():r.route==="activity"?os():r.route==="locked"?cs():r.route==="leagues"&&de(!0)}})}function ce(){const e=document.querySelector("#rpc-float");if(e){if(!r.rpcOpen||r.route==="portfolio"){e.innerHTML="";return}e.innerHTML=_e({rpcDraft:r.rpcDraft,rpcMsg:r.rpcMsg,rpcBusy:r.rpcBusy}),Ge({getDraft:()=>r.rpcDraft,setDraft:s=>{r.rpcDraft=s},setMsg:s=>{r.rpcMsg=s},setBusy:s=>{r.rpcBusy=s},getBusy:()=>r.rpcBusy,repaint:()=>E()})}}function E(){q(),r.route==="portfolio"?V():r.route==="home"?H():$(),k(),ce()}function ie(e){e==="gas"&&!r.gas&&!r.gasLoading&&ns(),(e==="validators"||e==="blocks")&&!r.tip&&!r.tipLoading&&rs(),e==="activity"&&!r.activity&&!r.activityLoading&&os(),e==="locked"&&!r.hexLocked&&!r.hexLockedLoading&&cs(),e==="leagues"&&!r.leagues&&!r.leaguesLoading&&de()}function le(e,s){r.route=e,r.tokenAddr=e==="token"?s?.toLowerCase()||r.tokenAddr:null,r.menuOpen=!1,r.dropOpen=null;const t=e==="token"&&r.tokenAddr?Le("token",r.tokenAddr):Le(e);location.hash!==t&&(location.hash=t),ie(e),E()}function Ft(){st(),document.body.dataset.ihmbSite="bropulse",document.body.classList.toggle("is-board-loading",r.loading),re.innerHTML=`
  <div class="shell">
    <h1 class="sr-only">BroPulse</h1>
    <header class="topbar">
      <a class="brand" href="#coins" data-route="home" aria-label="BroPulse home">
        ${as()}
        <span>BroPulse</span>
      </a>
      <nav class="nav" id="main-nav" aria-label="Main"></nav>
      <label class="search search-end">
        <span aria-hidden="true">⌕</span>
        <input id="q" type="search" placeholder="Search…" autocomplete="off" />
      </label>
    </header>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile"></nav>
    <nav id="suite-menu-host" aria-label="Suite menu"></nav>
    <aside id="rpc-float" aria-label="Custom RPC"></aside>
    <div id="view-main" class="view-main" tabindex="-1">
      <div id="view"></div>
      <p class="status" id="status" role="status"></p>
      <p class="nfa">PulseChain suite (Stats · Coins · Apps). Buy → bridge, Swap → PulseX. Fork bag = state-fork airdrops. Custom RPC stays in this browser. Shared footer may count page visits for the operator — no wallets or seeds leave this page. Not financial advice.</p>
    </div>
  </div>`,re.onclick=s=>{const t=s.target;if(!t)return;const a=t.closest("[data-drop-toggle]");if(a?.dataset.dropToggle){s.preventDefault();const c=a.dataset.dropToggle;r.dropOpen=r.dropOpen===c?null:c,q();return}if(t.closest("#menu-toggle")){s.preventDefault(),r.menuOpen=!r.menuOpen,r.dropOpen=null,q();return}if(t.closest("#rpc-toggle")){s.preventDefault(),r.menuOpen=!1,r.rpcOpen=!r.rpcOpen,r.rpcDraft=w(),q(),ce(),r.route==="portfolio"&&V();return}if(t.closest("[data-chart]")){s.stopPropagation();return}const n=t.closest("[data-route]");if(n?.dataset.route){s.preventDefault();const c=n.dataset.route,l=n.dataset.token||c==="token"&&n.getAttribute("href")?.split("/")[1]||null;le(c,l);return}!t.closest(".nav-drop")&&r.dropOpen&&(r.dropOpen=null,q());const o=t.closest("[data-window]");if(o?.dataset.window){s.preventDefault(),r.window=o.dataset.window,H(),k();return}if(t.closest("#include-oa")){s.preventDefault(),r.includeOa=!r.includeOa,r.status=r.includeOa?"Include OA — market caps use full supply":"Exclude OA — market caps drop Origin Address share",H(),k();return}if(t.closest("#show-usd")){s.preventDefault(),r.showUsd=!r.showUsd,r.status=r.showUsd?"Showing USD amounts":"Showing PLS amounts",H(),k();return}t.closest("#show-coins")&&(s.preventDefault(),document.querySelector("#coins")?.scrollIntoView({behavior:"smooth"}))};const e=document.querySelector("#q");e?.addEventListener("input",s=>{r.q=s.target.value,["home","stables","trends","bubbles","leagues","liquidity"].includes(r.route)&&E()}),e?.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),Ot(r.q))}),window.addEventListener("hashchange",()=>{const s=Xe();(s.route!==r.route||s.tokenAddr!==r.tokenAddr)&&(r.route=s.route,r.tokenAddr=s.tokenAddr,r.menuOpen=!1,r.dropOpen=null,ie(s.route),E())}),E(),ie(r.route),ce()}async function Ue(){r.loading=!0,document.body.classList.add("is-board-loading"),r.error=null,r.status=r.tokens.length?"Refreshing live quotes…":"Loading coin board…",k();try{const e=await Bs();r.tokens=e,r.byAddr=new Map(e.map(t=>[t.address,t]));const s=e.filter(t=>t.priceUsd!=null).length;r.status=`Live · ${s}/${e.length} quotes · DexScreener · ${new Date().toLocaleTimeString()}`}catch(e){r.error=e instanceof Error?e.message:"Board fetch failed",r.status=""}finally{r.loading=!1,document.body.classList.remove("is-board-loading"),E()}}async function Nt(){r.bagLoading=!0,r.bagError=null,V();try{r.bag=await He(r.bagAddr)}catch(e){r.bag=null,r.bagError=e instanceof Error?e.message:"Bag check failed"}finally{r.bagLoading=!1,V()}}async function qt(){r.forkLoading=!0,r.forkError=null,$();try{r.forkBag=await He(r.forkAddr)}catch(e){r.forkBag=null,r.forkError=e instanceof Error?e.message:"Fork bag check failed"}finally{r.forkLoading=!1,$()}}async function ns(){r.gasLoading=!0,r.gasError=null,r.route==="gas"&&$();try{r.gas=await Rs(),r.status=`Gas · Pulse ${r.gas.pulse.gasPriceGwei.toFixed(0)} gwei · ${new Date().toLocaleTimeString()}`}catch(e){r.gasError=e instanceof Error?e.message:"Gas compare failed"}finally{r.gasLoading=!1,r.route==="gas"&&$(),k()}}async function rs(){r.tipLoading=!0,r.tipError=null,(r.route==="validators"||r.route==="blocks")&&$();try{r.tip=await Fs(),r.tip.error?r.tipError=r.tip.error:r.status=`Tip · block ${r.tip.blockNumber.toLocaleString()} · ${new Date().toLocaleTimeString()}`}catch(e){r.tipError=e instanceof Error?e.message:"Tip read failed"}finally{r.tipLoading=!1,(r.route==="validators"||r.route==="blocks")&&$(),k()}}async function os(){r.activityLoading=!0,r.route==="activity"&&$();try{r.activity=await Ls(16),!r.activity.error&&r.activity.blocks[0]&&(r.status=`Activity · tip ${r.activity.blocks[0].number.toLocaleString()} · ${new Date().toLocaleTimeString()}`)}catch(e){r.activity={blocks:[],rpcUrl:w(),at:Date.now(),error:e instanceof Error?e.message:"Activity failed"}}finally{r.activityLoading=!1,r.route==="activity"&&$(),k()}}async function de(e=!1){if(r.leaguesLoading||r.leagues&&!e)return;r.leaguesLoading=!0,r.route==="leagues"&&$();const s=ne().find(a=>a.address.toLowerCase()===r.leagueAddr.toLowerCase())||ne()[2];r.leagueAddr=s.address;const t=oe(s.address)?.priceUsd??null;try{r.leagues=await Ks(s.address,s.symbol,t),r.leagues.error||(r.status=`Leagues · ${s.symbol} · top ${r.leagues.holders.length} · ${new Date().toLocaleTimeString()}`)}catch(a){r.leagues={token:s.address,symbol:s.symbol,priceUsd:t,holders:[],buckets:[],at:Date.now(),error:a instanceof Error?a.message:"Leagues failed"}}finally{r.leaguesLoading=!1,r.route==="leagues"&&$(),k()}}async function cs(){r.hexLockedLoading=!0,r.route==="locked"&&$();try{r.hexLocked=await Ws(),!r.hexLocked.error&&r.hexLocked.lockedHearts!=null&&(r.status=`Locked · ${g(r.hexLocked.lockedHearts)} HEX · day ${r.hexLocked.currentDay}`)}catch(e){r.hexLocked={address:y,lockedHearts:null,currentDay:null,at:Date.now(),error:e instanceof Error?e.message:"HEX locked failed"}}finally{r.hexLockedLoading=!1,r.route==="locked"&&$(),k()}}async function Ot(e){const s=e.trim();if(!s)return;if(/^\d+$/.test(s)){window.location.assign(p.scanBlock(Number(s)));return}if(/^0x[a-fA-F0-9]{64}$/.test(s)){window.location.assign(`${p.scan}tx/${s}`);return}if(/^0x[a-fA-F0-9]{40}$/.test(s)){const n=s.toLowerCase();if(r.byAddr.has(n)){le("token",n),r.status=`Token · ${B(n)}`,k();return}window.location.assign(p.scanAddress(n));return}const t=s.toLowerCase(),a=r.tokens.find(n=>n.symbol.toLowerCase()===t||n.symbol.toLowerCase().includes(t)||n.name.toLowerCase().includes(t));if(a){le("token",a.address),r.status=`Matched ${a.symbol}`,k();return}r.status=`No board match for “${s}” — try Dex or Scan`,k(),window.location.assign(`https://dexscreener.com/search?q=${encodeURIComponent(s)}`)}vs().finally(()=>{Ft(),Ue(),setInterval(()=>{Ue()},9e4)});
