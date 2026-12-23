import {loadPyodide} from './python-runtime/pyodide.mjs';
const indexURL = new URL('./python-runtime/', self.location.href).href;
let runtime;
const send = (type,value) => postMessage({type,value});
self.onmessage=async ({data})=>{
  let result;
  try{
    if(!runtime){
      send('status','Starting Python…');
      runtime=await loadPyodide({indexURL});
    }
    const py=runtime;
    const inputs=data.stdin.split('\n');
    py.setStdin({stdin:()=>inputs.shift()});
    let remaining=100000;
    const write=line=>{
      if(remaining<=0)return;
      const part=line.slice(0,remaining);
      remaining-=part.length+1;
      send('text',part+(remaining<=0?'\n[Output limit reached]':''));
    };
    py.setStdout({batched:write});py.setStderr({batched:write});
    send('status','Loading imported libraries…');
    await py.loadPackagesFromImports(data.code,{messageCallback:m=>send('status',m)});
    if(py.loadedPackages.matplotlib){
      py.runPython('import matplotlib as _lab_mpl\n_lab_mpl.use("Agg")\nimport matplotlib.pyplot as _lab_plt\n_lab_plt.close("all")\n_lab_plt.show = lambda *a, **kw: None');
    }
    send('status','Running…');
    result=await py.runPythonAsync(data.code);
    if(result!==undefined){
      write(String(result));
    }
    if(py.loadedPackages.matplotlib){
      const plots=py.runPython(`import io as _lab_io, base64 as _lab_b64
def _lab_export():
    images = []
    for number in _lab_plt.get_fignums()[:6]:
        buf = _lab_io.BytesIO()
        _lab_plt.figure(number).savefig(buf, format="png", dpi=90, bbox_inches="tight")
        images.append(_lab_b64.b64encode(buf.getvalue()).decode("ascii"))
    return images
_lab_export()`);
      try{for(const plot of plots.toJs())send('plot',plot);}finally{plots.destroy();}
    }
    send('done','Finished');
  }catch(error){send('text',String(error));send('done','Execution failed');}
  finally{result?.destroy?.();}
};
