import * as Lucide from 'lucide-react';
const icons = ['Crane', 'Tractor', 'Truck', 'Drill', 'Hook', 'Construction', 'Building2', 'Factory', 'Hammer', 'Wrench', 'Zap', 'Droplets', 'Scissors', 'ArrowUpSquare', 'MoreHorizontal', 'Box', 'Cog', 'Settings', 'UtilityPole', 'Cable', 'Pickaxe', 'Shovel'];
icons.forEach(i => {
    console.log(`${i}: ${!!Lucide[i]}`);
});
