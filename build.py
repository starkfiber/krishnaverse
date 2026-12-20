"""Build a new static tree with an explicit file list."""
from pathlib import Path
import json,shutil,sys
root=Path(__file__).resolve().parent
def inputs(modules):
    for key in 'ik-1.1 ik-1.6 ik-2.6 ik-2.1 ik-3.5 ik-3.6 ik-4.1 ik-4.5 ik-5.10 ik-6.8 ik-8.5 ik-7.5 ik-8.7 ik-9.5 ik-9.8 ik-10.6 ik-10.8 ik-11.1 ik-11.10'.split():
        for width in (360,744):
            name=f'paintings/{key}-{width}.webp'
            yield name,root/name
    for key in ('ik-5.1','ik-6.6','ik-7.6','bg-9.27','bg-2.47','bg-4.1','bg-4.3','bg-4.8','bg-8.17','bg-8.18','bg-8.20','bg-18.66'):
        for width in (360,900,1536):
            name=f'paintings/{key}-{width}.webp'
            yield name,root/name
    three=modules/'three'
    if json.loads((three/'package.json').read_text())['version']!='0.180.0':
        raise ValueError('Three.js version mismatch')
    for name in ('index.html','stars.js','stars.css','lotus.svg','gita.json','atlas.mjs','motion.mjs','sections.mjs','sections.css',
                 'talk.html','talk.css','talk.mjs','talk-data.mjs',
                 'sacred-time/app.mjs','sacred-time/clock.mjs','sacred-time/illumination.mjs','sacred-time/style.css','sacred-time/ages.mjs',
                 'sacred-time/astro.mjs','sacred-time/chakra.mjs','sacred-time/sky.mjs','sacred-time/dawn.mjs','sacred-time/planets.mjs',
                 'sprint-7/art/plain.webp','sprint-7/art/conversation.webp','sprint-7/field.mjs',
                 'sprint-7/art/garden.webp','sprint-7/art/offering.webp','sprint-7/art/hearth.webp','sprint-7/art/orchard.webp',
                 'sprint-7/art/immensity.png','sprint-7/art/flute.png','sprint-7/lenses.mjs','sprint-7/motifs.mjs',
                 'sprint-7/pilgrimage.mjs','sprint-7/pilgrimage.css','sprint-7/flight.mjs','sprint-7/route.mjs',
                 'sprint-7/entry.mjs','sprint-7/index.mjs','sprint-7/scene.mjs','sprint-7/sequence.mjs',
                 'sprint-7/story.mjs','sprint-7/playback.mjs','sprint-7/style.css','sprint-7/art/dawn.webp',
                 'sprint-7/art/sight.webp','sprint-7/art/return.webp'):
        yield name,root/name
    for name in ('three.module.min.js','three.core.min.js'):
        yield name,three/'build'/name
    yield 'LICENSE.txt',three/'LICENSE'

def build(out,modules):
    files=list(inputs(modules))
    out.mkdir(parents=True,exist_ok=False)
    for name,src in files:
        target=out/name
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(src,target)

if __name__=='__main__':
    build(Path(sys.argv[1])/'krishnaverse', Path(sys.argv[2]) if len(sys.argv)>2 else root/'node_modules')
