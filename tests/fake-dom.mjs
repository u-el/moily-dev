/* Minimal DOM for rendering tests in Node: enough for the moily view modules (no layout, no CSS). */
class FakeNode{
 constructor(tag){this.tagName=String(tag).toUpperCase();this.children=[];this.attributes={};this.listeners={};this.className='';this._text='';this.disabled=false;this.value='';this.checked=false;this.style={};this.dataset={};this.parent=null;
  this.classList={add:(...c)=>{this.className=[...new Set([...this.className.split(' ').filter(Boolean),...c])].join(' ');},contains:c=>this.className.split(' ').includes(c),
   remove:(...c)=>{this.className=this.className.split(' ').filter(x=>x&&!c.includes(x)).join(' ');},
   toggle:(c,on)=>{const want=on===undefined?!this.classList.contains(c):!!on;if(want)this.classList.add(c);else this.classList.remove(c);return want;}};}
 append(...nodes){for(const n of nodes){if(n==null)continue;const node=typeof n==='string'?Object.assign(new FakeNode('#text'),{_text:n}):n;node.parent?.children.splice(node.parent.children.indexOf(node),1);node.parent=this;this.children.push(node);}}
 insertBefore(node,ref){this.append(node);const i=ref?this.children.indexOf(ref):-1;if(i>=0){this.children.pop();this.children.splice(i,0,node);}return node;}
 replaceChildren(...nodes){for(const c of this.children)c.parent=null;this.children=[];this.append(...nodes);}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}
 set textContent(v){this.replaceChildren();this._text=String(v);}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 set innerHTML(v){this._html=String(v);this.children=[];}
 get innerHTML(){return this._html||'';}
 setAttribute(k,v){this.attributes[k]=String(v);if(k==='class')this.className=String(v);}
 getAttribute(k){return this.attributes[k]??null;}
 removeAttribute(k){delete this.attributes[k];if(k==='tabindex')delete this.tabIndex;}
 addEventListener(type,fn){(this.listeners[type]||=[]).push(fn);}
 fire(type){const handler=this['on'+type];const out=[];if(handler)out.push(handler.call(this,{type,target:this,preventDefault(){}}));for(const fn of this.listeners[type]||[])out.push(fn.call(this,{type,target:this,preventDefault(){}}));return Promise.all(out);}
 click(){if(this.disabled)return Promise.resolve();return this.fire('click');}
 /* Test helpers */
 all(pred){const out=[];const walk=n=>{for(const c of n.children){if(pred(c))out.push(c);walk(c);}};walk(this);return out;}
 find(pred){return this.all(pred)[0]||null;}
 byText(tag,text){return this.find(n=>n.tagName===tag.toUpperCase()&&n.textContent.includes(text));}
 get text(){return this.all(n=>n.tagName==='#TEXT'||(!n.children.length&&n._text)).map(n=>n._text).filter(Boolean).join('\n');}
}
export function installFakeDom(){
 const body=new FakeNode('body');
 const downloads=[];
 globalThis.document={createElement:t=>new FakeNode(t),createElementNS:(ns,t)=>new FakeNode(t),body,getElementById:()=>null};
 globalThis.confirm=()=>true;
 const realURL=globalThis.URL;
 globalThis.URL=Object.assign(function(...a){return new realURL(...a);},realURL,{createObjectURL:blob=>{downloads.push(blob);return 'blob:'+downloads.length;},revokeObjectURL:()=>{}});
 return {body,downloads,FakeNode};
}
export const tick=async(n=3)=>{for(let i=0;i<n;i++)await new Promise(r=>setTimeout(r,0));};
