import * as Lucide from 'lucide-react';
const icons = ['Truck', 'Drill', 'Pickaxe', 'Construction', 'Cylinder', 'ArrowDownToLine', 'ArrowDownSquare', 'ArrowDownCircle', 'ArrowDown'];
icons.forEach(i => {
    console.log(`${i}: ${!!Lucide[i]}`);
});
