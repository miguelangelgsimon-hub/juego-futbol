# Convierte los .glb de Quaternius (CC0) a js/modelos.js: una malla por personaje, 20 huesos, datos compactos en base64.
# uso: python3 -I pruebas/convierte_modelos.py modelos_origen js/modelos.js
import json, struct, sys, os, base64
import numpy as np
src, out = sys.argv[1:3]; REAL = {x.lower(): x for x in os.listdir(src)}
def todo(f): return [(f, 'Body Legs Feet Head')]
def hombre(c): return [('men_casual2','Body'),('men_casual','Legs Feet'),(c,'Head')]
def mujer(c): return [('women_casual','Body'),('women_adventurer','Legs Feet'),(c,'Head')]
RECETAS = dict(marea=todo('men_beach'), cresta=todo('men_punk'), cometa=todo('men_spacesuit'), rancho=todo('men_farmer'), nova=todo('women_scifi'), bruma=todo('women_witch'), chispa=todo('women_punk'), sombra=todo('women_medieval'),
  ninja=todo('men_swat'), nubarron=todo('men_king'), zarza=todo('women_formal'), duna=todo('men_adventurer'), escarcha=todo('women_soldier'), voltaje=todo('women_suit'), colmillo=todo('men_suit'), magma=todo('men_worker'), eq1=hombre('men_beach'), eq2=mujer('women_casual'), eq3=hombre('men_suit'), eq4=mujer('women_formal'), eq5=hombre('men_casual'))
H = ['Hips','Abdomen','Torso','Chest','Neck','Head','Shoulder.L','UpperArm.L','LowerArm.L','Hand.L','Shoulder.R','UpperArm.R','LowerArm.R','Hand.R','UpperLeg.L','LowerLeg.L','Foot.L','UpperLeg.R','LowerLeg.R','Foot.R']
PA = {'Hips':None,'Abdomen':'Hips','Torso':'Abdomen','Chest':'Torso','Neck':'Chest','Head':'Neck','UpperLeg.L':'Hips','UpperLeg.R':'Hips'}
for s in 'LR': PA.update({f'Shoulder.{s}':'Chest',f'UpperArm.{s}':f'Shoulder.{s}',f'LowerArm.{s}':f'UpperArm.{s}',f'Hand.{s}':f'LowerArm.{s}',f'LowerLeg.{s}':f'UpperLeg.{s}',f'Foot.{s}':f'LowerLeg.{s}'})
T = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; N = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
res = {}
for nom, rec in RECETAS.items():
  pos=[];nor=[];ji=[];we=[];mi=[];idx=[];mats=[]; off=0; hp={}
  for fich, piezas in rec:
    b = open(os.path.join(src, REAL[fich+'.glb']), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); bn = b[28+n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = T[a['componentType']]; k = N[a['type']]; o = v.get('byteOffset',0)+a.get('byteOffset',0); st = v.get('byteStride', 0)
        if st and st != k*t().nbytes: r = np.stack([np.frombuffer(bn, t, k, o+st*q) for q in range(a['count'])])
        else: r = np.frombuffer(bn, t, a['count']*k, o).reshape(-1, k)
        return r.astype(float)/np.iinfo(t).max if a.get('normalized') else r
    base=len(mats); mats += [(piezas.split()[0]+':' if len(rec)>1 else '')+m['name'] for m in j['materials']]
    for nd in j['nodes']:
        if 'mesh' not in nd or 'skin' not in nd or j['meshes'][nd['mesh']]['name'].split('_')[-1].replace('Pants','Legs') not in piezas.split(): continue
        sk = j['skins'][nd['skin']]; ibm = acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); names=[j['nodes'][q]['name'] for q in sk['joints']]
        pn = {c:i for i,q in enumerate(j['nodes']) for c in q.get('children',[])}
        def hueso(q):
            while q is not None and j['nodes'][q]['name'] not in H: q = pn.get(q)
            return H.index(j['nodes'][q]['name']) if q is not None else 0
        mapa = np.array([hueso(q) for q in sk['joints']])
        for i,nm in enumerate(names):
            if nm in H and nm not in hp: hp[nm] = np.linalg.inv(ibm[i])[:3,3]
        for p in j['meshes'][nd['mesh']]['primitives']:
            if len(rec) > 1 and mats[p['material']+base] == 'Legs:LightGreen': continue # sin rinoneras
            A = p['attributes']; P = acc(A['POSITION']); pos.append(P); nor.append(acc(A['NORMAL'])); ji.append(mapa[acc(A['JOINTS_0']).astype(int)]); we.append(acc(A['WEIGHTS_0'])); mi.append(np.full(len(P), p['material']+base)); idx.append(acc(p['indices']).astype(int).ravel()+off); off += len(P)
  pos,nor,ji,we,mi,idx = map(np.concatenate,(pos,nor,ji,we,mi,idx)); hs = np.array([hp[h] for h in H])
  if hs[H.index('Head')][2] - hs[0][2] > .3*abs(hs[H.index('Head')][1] - hs[0][1]) + 1e-6: # z arriba -> y arriba
      R = np.array([[1,0,0],[0,0,1],[0,-1,0]]); pos=pos@R.T; nor=nor@R.T; hs=hs@R.T
  e = 1.62/(hs[H.index('Head')][1]-pos[:,1].min()); y0=pos[:,1].min(); pos=(pos-[0,y0,0])*e; hs=(hs-[0,y0,0])*e
  tot = we.sum(1,keepdims=True); we = np.where(tot>0, we/np.maximum(tot,1e-9), [1,0,0,0]); w8 = np.round(we*255).astype(np.uint8)
  # solo cuentan los materiales usados
  us = sorted(set(mi.tolist())); mi = np.array([us.index(x) for x in mi]); mats = [mats[u] for u in us]
  # suelda vertices de la misma posicion y material con normales parecidas (menos de 50 grados): superficie suave y menos datos
  q = np.round(pos*8000).astype(int); nn = nor/np.maximum(1e-9,np.linalg.norm(nor,axis=1,keepdims=True)); gr = {}; nuevo = np.zeros(len(q),int); V = []
  for i in range(len(q)):
      k = (*q[i], mi[i]); c = None
      for g in gr.setdefault(k, []):
          if V[g][1] @ nn[i] > .64*np.linalg.norm(V[g][1]): c = g; break
      if c is None: c = len(V); V.append([i, nn[i].copy()]); gr[k].append(c)
      else: V[c][1] += nn[i]
      nuevo[i] = c
  idx = nuevo[idx]; tr = idx.reshape(-1,3); tr = tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]; idx = tr.ravel().astype('<u2'); ii = np.array([v[0] for v in V]); N8 = np.array([np.round(v[1]/np.linalg.norm(v[1])*127) for v in V]).astype(np.int8); assert len(V) < 65536
  raw = q[ii].astype('<i2').tobytes()+idx.tobytes()+N8.tobytes()+ji[ii].astype(np.uint8).tobytes()+w8[ii].tobytes()+mi[ii].astype(np.uint8).tobytes()
  res[nom] = dict(v=len(V), i=len(idx), m=mats, h=[[round(x,4) for x in r] for r in hs.tolist()], d=base64.b64encode(raw).decode())
  print(nom, len(V), 'vertices', len(idx)//3, 'triangulos', len(raw)//1024, 'KB', mats)
open(out,'w').write('// Personajes de Quaternius (quaternius.com), licencia CC0 1.0. Generado con pruebas/convierte_modelos.py\nconst MODELOS = '+json.dumps(dict(huesos=H, padres=[H.index(PA[h]) if PA[h] else -1 for h in H], lista=res),separators=(',',':'))+';\n')
