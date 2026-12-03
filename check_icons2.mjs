import * as Lucide from 'lucide-react';
const icons = ['Anchor', 'Magnet', 'Weight', 'Forklift', 'HardHat', 'Container', 'Cone'];
icons.forEach(i => {
    console.log(`${i}: ${!!Lucide[i]}`);
});
