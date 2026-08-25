/**
 * Seed script Ôø?populates the database with realistic data
 * Run with: npx tsx src/lib/db/seed.ts
 */
import { nanoid } from 'nanoid';
import { db, query, run, exec } from './index';
import path from 'node:path';
import fs from 'node:fs';

const now = Date.now();

// ============= Schema (run push first if not done) =============
const SCHEMA_PATH = path.join(process.cwd(), 'src', 'lib', 'db', 'schema.sql');
if (!fs.existsSync(SCHEMA_PATH)) {
  console.error(`Schema file not found: ${SCHEMA_PATH}`);
  process.exit(1);
}
exec(fs.readFileSync(SCHEMA_PATH, 'utf-8'));
console.log('üì¶ Schema applied\n');

// ============= Data =============
const userSeeds = [
  { name: 'Alice (Admin)', email: 'admin@robohub.dev', role: 'admin', reputation: 9999, bio: 'Platform admin. Former KUKA engineer.' },
  { name: 'Bob (KUKA Expert)', email: 'bob@robohub.dev', role: 'expert', reputation: 3500, bio: 'KUKA KR & LBR specialist. 12 years industrial automation.' },
  { name: 'Chen Wei (Unitree Dev)', email: 'chen@robohub.dev', role: 'expert', reputation: 2100, bio: 'Unitree G1 / H1 dev. ROS2 + Isaac Lab.' },
  { name: 'Diana Seller', email: 'diana@sellbot.io', role: 'seller', reputation: 500, bio: 'Refurbished industrial robot dealer. Detroit.' },
  { name: 'Eric Hobbyist', email: 'eric@diy.dev', role: 'user', reputation: 200, bio: 'Building my 3rd cobot. Love OttoDIY & open source.' },
  { name: 'Fiona Researcher', email: 'fiona@mit.edu', role: 'user', reputation: 800, bio: 'MIT CSAIL Ôø?manipulation research.' },
  { name: 'Marco (Italian Maker)', email: 'marco@fablab.it', role: 'user', reputation: 350, bio: 'FabLab Milano, ROS teacher.' },
  { name: 'Yuki (Tokyo Dev)', email: 'yuki@rhoban.jp', role: 'user', reputation: 1200, bio: 'Rhoban team, Microban maintainer.' },
  { name: 'Priya (RoboShop India)', email: 'priya@roboshy.in', role: 'seller', reputation: 600, bio: 'RoboShy marketplace operator.' },
  { name: 'Wang Peng (Fourier)', email: 'wang@fourier.cn', role: 'seller', reputation: 900, bio: 'Fourier GR-1 product manager.' },
];

const categorySeeds = [
  { slug: 'industrial-arm', name: 'Industrial Robots', icon: 'üè≠' },
  { slug: 'cobot', name: 'Collaborative Robots', icon: 'ü§ù' },
  { slug: 'humanoid', name: 'Humanoid Robots', icon: 'üßç' },
  { slug: 'quadruped', name: 'Quadruped Robots', icon: 'üêï' },
  { slug: 'mobile-robot', name: 'AMR / AGV', icon: 'üöó' },
  { slug: 'service-robot', name: 'Service Robots', icon: 'FOOD' },
  { slug: 'drone', name: 'Drones / UAV', icon: 'üöÅ' },
  { slug: 'component', name: 'Components & Parts', icon: '‚öôÔ∏è' },
  { slug: 'gripper', name: 'Grippers / End-effectors', icon: 'HAND' },
  { slug: 'software', name: 'Software / SDKs', icon: 'üíæ' },
];

const brandSeeds = [
  { name: 'KUKA', country: 'Germany', website: 'https://kuka.com', founded: 1898, description: 'German industrial robot leader. KR series & LBR iiwa cobot.' },
  { name: 'ABB', country: 'Switzerland', website: 'https://abb.com/robotics', founded: 1988, description: 'Swiss-Swedish multinational. IRB series & GoFa cobots.' },
  { name: 'FANUC', country: 'Japan', website: 'https://fanuc.com', founded: 1972, description: 'Japanese industrial robot giant. CRX cobot series.' },
  { name: 'Yaskawa', country: 'Japan', website: 'https://yaskawa.com', founded: 1915, description: 'Motoman industrial & HC cobot series.' },
  { name: 'Universal Robots', country: 'Denmark', website: 'https://universal-robots.com', founded: 2005, description: 'Cobot pioneer. UR3e / UR5e / UR10e / UR20 / UR30.' },
  { name: 'Unitree Robotics', country: 'China', website: 'https://unitree.com', founded: 2017, description: 'Quadruped & humanoid leader. Go2 / B2 / G1 / H1 / H2.' },
  { name: 'Fourier Intelligence', country: 'China', website: 'https://fftai.com', founded: 2015, description: 'GR-1 / GR-2 humanoid, rehabilitation robotics.' },
  { name: 'AgiBot', country: 'China', website: 'https://agibot.com', founded: 2023, description: 'Êô∫ÂÖÉÊú∫Âô®Ôø? ËøúÂæÅ A2 / ÁÅµÁäÄ X2 / Genie.' },
  { name: 'Agility Robotics', country: 'USA', website: 'https://agilityrobotics.com', founded: 2015, description: 'Digit humanoid for logistics.' },
  { name: 'Apptronik', country: 'USA', website: 'https://apptronik.com', founded: 2016, description: 'Apollo humanoid for industry.' },
  { name: 'Figure AI', country: 'USA', website: 'https://figure.ai', founded: 2022, description: 'Figure 01 / 02 humanoid.' },
  { name: 'Boston Dynamics', country: 'USA', website: 'https://bostondynamics.com', founded: 1992, description: 'Spot quadruped, Atlas humanoid.' },
  { name: 'UBTECH', country: 'China', website: 'https://ubtrobot.com', founded: 2012, description: 'Walker humanoid, education robots.' },
  { name: 'Pudu Robotics', country: 'China', website: 'https://pudurobotics.com', founded: 2016, description: 'BellaBot / KettyBot / FlashBot service robots.' },
  { name: 'Elephant Robotics', country: 'China', website: 'https://elephantrobotics.com', founded: 2017, description: 'myCobot / myArm / Mercury arms.' },
  { name: 'Realman', country: 'China', website: 'https://realman-robotics.com', founded: 2019, description: 'Ë∂äÁñÜ. Dobot arms.' },
  { name: 'Techman Robot', country: 'Taiwan', website: 'https://tm-robot.com', founded: 2012, description: 'TM cobot series.' },
  { name: 'Omron', country: 'Japan', website: 'https://omron.com', founded: 1933, description: 'TM collaborative robots.' },
  { name: 'DJI', country: 'China', website: 'https://dji.com', founded: 2006, description: 'Drone leader. Agras / Mavic / Matrice.' },
  { name: 'Rokae', country: 'China', website: 'https://rokae.com', founded: 2014, description: 'Industrial & collaborative robots.' },
  { name: 'JAKA Robotics', country: 'China', website: 'https://jaka.com', founded: 2014, description: 'ËäÇÂç°. Mini & Zu cobots.' },
  { name: 'Aubo Robotics', country: 'China', website: 'https://aubo-robotics.com', founded: 2014, description: 'ÈÅ®Âçö. i-series cobots.' },
  { name: 'Estun', country: 'China', website: 'https://estun.com', founded: 1993, description: 'Industrial robots & motion control.' },
  { name: 'InMoov', country: 'France', website: 'https://inmoov.fr', founded: 2012, description: 'Open-source 3D-printable humanoid.' },
];

const productSeeds = [
  { name: 'KUKA KR 16 R1610 Arc Welding', model: 'KR 16 R1610', brand: 'KUKA', category: 'industrial-arm', tagline: '6-axis industrial robot. 16kg payload, 1610mm reach. Arc welding specialist.', description: 'Refurbished KUKA KR 16 R1610 6-axis industrial robot. Originally from a Tier-1 automotive supplier. Tested with full diagnostics. Includes KRC4 controller, teach pendant (KUKA smartPAD), and 6 months warranty. Ideal for arc welding, material handling, and machine tending.', price: 2150000, currency: 'USD', condition: 'refurbished', year: 2018, location: 'Detroit, MI, USA', specs: { payload_kg: 16, reach_mm: 1610, dof: 6, repeatability_mm: 0.05, weight_kg: 245, controller: 'KRC4', axes: 6 }, tags: ['kuka', 'industrial', 'welding', '6-axis', 'refurbished'] },
  { name: 'ABB IRB 1200 7kg Compact Industrial Arm', model: 'IRB 1200 7/0.7', brand: 'ABB', category: 'industrial-arm', tagline: 'Compact 7kg payload, 700mm reach. Perfect for small parts assembly.', description: 'New ABB IRB 1200 with IRC5 controller. Industry-leading path accuracy. 7kg payload makes it ideal for electronics assembly, polishing, and small-parts machine tending. Includes 1-year manufacturer warranty.', price: 3800000, currency: 'USD', condition: 'new', year: 2024, location: 'Shanghai, China', specs: { payload_kg: 7, reach_mm: 700, dof: 6, repeatability_mm: 0.02, weight_kg: 52, controller: 'IRC5' }, tags: ['abb', 'industrial', 'compact', 'assembly', '6-axis'] },
  { name: 'Universal Robots UR30 Heavy Payload Cobot', model: 'UR30', brand: 'Universal Robots', category: 'cobot', tagline: '30kg payload collaborative robot. Reach 1300mm. Industry 4.0 ready.', description: 'New Universal Robots UR30 cobot. The heaviest payload in the UR lineup. Ideal for machine tending, palletizing, and heavy material handling. Includes the new PolyScope 5+ software, force-torque sensor, and safety-rated category 3 PLd. 1-year warranty.', price: 4650000, currency: 'USD', condition: 'new', year: 2024, location: 'Copenhagen, Denmark', specs: { payload_kg: 30, reach_mm: 1300, dof: 6, repeatability_mm: 0.1, weight_kg: 63.5, controller: 'CB3.20', force_torque: true }, tags: ['ur', 'cobot', 'collaborative', '30kg', 'palletizing'] },
  { name: 'Unitree G1 Humanoid Robot (Basic)', model: 'G1 Basic', brand: 'Unitree Robotics', category: 'humanoid', tagline: 'Compact humanoid. 43 DOF. From $17,990. ROS2 + SDK.', description: 'Unitree G1 humanoid robot. The most affordable full-body humanoid on the market. 43 degrees of freedom. Compatible with ROS2, Unitree SDK, and simulation (Isaac Lab, MuJoCo). Perfect for embodied AI research, education, and secondary development.', price: 1799000, currency: 'USD', condition: 'new', year: 2025, location: 'Hangzhou, China', specs: { dof: 43, height_mm: 1270, weight_kg: 35, battery_h: 2, ros2: true, sdk: 'unitree_sdk2' }, tags: ['unitree', 'humanoid', 'g1', 'research', 'ros2'] },
  { name: 'Unitree H2 Humanoid Robot (Full-Scale)', model: 'H2', brand: 'Unitree Robotics', category: 'humanoid', tagline: 'Full-scale humanoid successor to H1. Dexterous hands. 1.8m tall.', description: 'Unitree H2 Ôø?the new flagship humanoid. Full-scale adult-size, dexterous hands, advanced locomotion. Designed for industrial pilots and high-end research. Lead time 6-8 weeks.', price: 2990000, currency: 'USD', condition: 'new', year: 2026, location: 'Hangzhou, China', specs: { dof: 54, height_mm: 1800, weight_kg: 70, battery_h: 3, ros2: true, sdk: 'unitree_sdk2', hands: 'dexterous' }, tags: ['unitree', 'humanoid', 'h2', 'flagship', 'industrial'] },
  { name: 'Unitree Go2 Quadruped Robot (Pro)', model: 'Go2 Pro', brand: 'Unitree Robotics', category: 'quadruped', tagline: '4-legged robot dog. LiDAR + 4D radar. ROS2 ready. $2,800.', description: "Unitree Go2 Pro quadruped robot. The world's most popular robot dog. Comes with 4D LiDAR, 4D mmWave radar, depth camera. ROS2 support, Unitree SDK, LiDAR SLAM. Battery 2-4 hours depending on load. Excellent for research and patrol.", price: 280000, currency: 'USD', condition: 'new', year: 2025, location: 'Hangzhou, China', specs: { dof: 12, payload_kg: 8, weight_kg: 8, max_speed_ms: 3.7, ros2: true, lidar: '3D', camera: 'depth', battery_h: 4 }, tags: ['unitree', 'go2', 'quadruped', 'lidar', 'ros2', 'affordable'] },
  { name: 'Boston Dynamics Spot (Explorer)', model: 'Spot Explorer', brand: 'Boston Dynamics', category: 'quadruped', tagline: 'Industry-grade quadruped. $150k+ payload tested. Trusted by BP, NASA.', description: 'Boston Dynamics Spot Explorer. The industry standard for autonomous inspection. Comes with depth cameras, IMU, and Spot ARM option. Tested in oil rigs, construction sites, and public safety scenarios. SDK + ROS2 integration.', price: 15000000, currency: 'USD', condition: 'new', year: 2024, location: 'Waltham, MA, USA', specs: { dof: 12, payload_kg: 14, weight_kg: 32, max_speed_ms: 1.6, ros2: true, sdk: 'spot_sdk', battery_h: 1.5 }, tags: ['boston', 'spot', 'quadruped', 'industrial', 'inspection'] },
  { name: 'Fourier GR-1 Humanoid Robot', model: 'GR-1', brand: 'Fourier Intelligence', category: 'humanoid', tagline: 'Chinese humanoid with 44 DOF. Force-controlled. Healthcare origin.', description: 'Fourier GR-1 humanoid robot. 44 degrees of force-controlled joints. Originally developed for rehabilitation, now adopted for industrial pilots. Comprehensive SDK supports reinforcement learning and imitation learning workflows.', price: 2500000, currency: 'USD', condition: 'new', year: 2025, location: 'Shanghai, China', specs: { dof: 44, height_mm: 1650, weight_kg: 55, battery_h: 2, ros2: true, sdk: 'fftai_sdk', force_control: true }, tags: ['fourier', 'gr-1', 'humanoid', 'force_control', 'china'] },
  { name: 'Pudu BellaBot Pro Service Robot', model: 'BellaBot Pro', brand: 'Pudu Robotics', category: 'service-robot', tagline: 'Premium food delivery robot. Multi-robot coordination. Used in 60+ countries.', description: 'Pudu BellaBot Pro Ôø?the world\'s most popular food delivery robot. Multi-robot coordination via PUDU scheduler, dual SLAM, 4 trays, 10-hour battery. Trusted by 60,000+ restaurants globally. SDK + ROS2 available.', price: 1200000, currency: 'USD', condition: 'new', year: 2024, location: 'Shenzhen, China', specs: { dof: 0, payload_kg: 40, weight_kg: 59, max_speed_ms: 1.2, ros2: true, autonomy_h: 10, multi_robot: true }, tags: ['pudu', 'bellabot', 'service', 'delivery', 'restaurant'] },
  { name: 'AgiBot ËøúÂæÅ A2 Humanoid Robot', model: 'ËøúÂæÅ A2', brand: 'AgiBot', category: 'humanoid', tagline: 'Êô∫ÂÖÉËøúÂæÅ A2. Industrial-grade humanoid. 49 DOF.', description: 'AgiBot ËøúÂæÅ A2 Ôø?industrial-grade humanoid from Êô∫ÂÖÉÊú∫Âô®Ôø? 49 DOF, integrated with industrial sensors and tooling. Supports SDK + ROS2. Used in factory pilots and embodied AI research.', price: 3500000, currency: 'USD', condition: 'new', year: 2025, location: 'Shanghai, China', specs: { dof: 49, height_mm: 1690, weight_kg: 65, battery_h: 2.5, ros2: true, sdk: 'agibot_sdk', force_control: true }, tags: ['agibot', 'humanoid', 'industrial', 'china', 'a2'] },
  { name: 'Yaskawa Motoman GP180-120 Industrial Arm', model: 'GP180-120', brand: 'Yaskawa', category: 'industrial-arm', tagline: 'Heavy-payload 120kg industrial robot. Material handling, machine tending.', description: 'Yaskawa Motoman GP180-120. 120kg payload, 2702mm reach. New YRC1000 controller. Excellent for heavy material handling, machine tending, and palletizing. 1-year manufacturer warranty.', price: 5800000, currency: 'USD', condition: 'new', year: 2024, location: 'Kitakyushu, Japan', specs: { payload_kg: 120, reach_mm: 2702, dof: 6, repeatability_mm: 0.05, weight_kg: 1090, controller: 'YRC1000' }, tags: ['yaskawa', 'motoman', 'industrial', 'heavy_pay', 'palletizing'] },
  { name: 'FANUC CRX-10iA/L Collaborative Robot', model: 'CRX-10iA/L', brand: 'FANUC', category: 'cobot', tagline: 'FANUC cobot. 10kg payload, 1418mm reach. Easy drag-to-teach.', description: 'FANUC CRX-10iA/L collaborative robot. The easy-to-use cobot. Drag-to-teach programming, tablet interface, no-code setup. Perfect for small businesses entering automation.', price: 3500000, currency: 'USD', condition: 'new', year: 2024, location: 'Oshino, Japan', specs: { payload_kg: 10, reach_mm: 1418, dof: 6, repeatability_mm: 0.04, weight_kg: 40, controller: 'R-30iB Mini Plus', drag_teach: true }, tags: ['fanuc', 'cobot', 'crx', 'drag_teach', 'japan'] },
  { name: 'UBTECH Walker S2 Industrial Humanoid', model: 'Walker S2', brand: 'UBTECH', category: 'humanoid', tagline: 'Walker S2 humanoid. Auto battery swap. 52 DOF. AutoFactory ready.', description: 'UBTECH Walker S2 Ôø?the first humanoid designed for the AutoFactory. 52 degrees of freedom, auto battery swap, integrated with WMS/MES. Used in BYD and Foxconn pilots.', price: 4200000, currency: 'USD', condition: 'new', year: 2025, location: 'Shenzhen, China', specs: { dof: 52, height_mm: 1620, weight_kg: 60, battery_h: 2, auto_swap: true, ros2: true, sdk: 'ubtech_sdk' }, tags: ['ubtech', 'walker', 'humanoid', 'autofactory', 'china'] },
  { name: 'DJI Matrice 350 RTK Industrial Drone', model: 'Matrice 350 RTK', brand: 'DJI', category: 'drone', tagline: 'Flagship industrial drone. 55-min flight. IP55 rated. Payload interchangeable.', description: 'DJI Matrice 350 RTK Ôø?the new flagship industrial drone. 55 minutes max flight time, IP55 rating, O3 Enterprise transmission, 6-direction sensing. Supports Zenmuse H20T, L2 LiDAR, P1 photogrammetry. Trusted by surveyors, public safety, and energy inspection worldwide.', price: 1320000, currency: 'USD', condition: 'new', year: 2024, location: 'Shenzhen, China', specs: { dof: 0, payload_kg: 2.7, weight_kg: 6.47, max_speed_ms: 23, ros2: true, sdk: 'dji_onboard_sdk', battery_min: 55, ip_rating: 'IP55' }, tags: ['dji', 'drone', 'industrial', 'matrice', 'rtk'] },
  { name: 'Elephant Robotics myCobot 280 Pi', model: 'myCobot 280 Pi', brand: 'Elephant Robotics', category: 'cobot', tagline: '6-DOF desktop cobot. Raspberry Pi 4B built-in. ROS2 ready. $999.', description: 'myCobot 280 Pi Ôø?the most popular educational cobot. 6-DOF, 250g payload, Raspberry Pi 4B integrated. Runs ROS2 natively. Python + Blockly programming. Perfect for AI/ML education and lightweight research.', price: 99900, currency: 'USD', condition: 'new', year: 2024, location: 'Shenzhen, China', specs: { payload_kg: 0.25, reach_mm: 280, dof: 6, repeatability_mm: 0.5, weight_kg: 0.96, controller: 'Raspberry Pi 4B', ros2: true }, tags: ['elephant', 'mycobot', 'education', 'raspberry', 'cobot', 'affordable'] },
  { name: 'Omron TM12S Cobot with Vision', model: 'TM12S', brand: 'Omron', category: 'cobot', tagline: '12kg cobot with integrated vision. Up to 1300mm reach.', description: 'Omron TM12S collaborative robot with built-in vision system. Landmark vision software. 12kg payload, 1300mm reach. No external controller needed Ôø?vision and motion in one box.', price: 3200000, currency: 'USD', condition: 'new', year: 2024, location: 'Shimogyo, Japan', specs: { payload_kg: 12, reach_mm: 1300, dof: 6, repeatability_mm: 0.1, weight_kg: 33, vision: 'integrated', ros2: true }, tags: ['omron', 'tm', 'cobot', 'vision', 'japan'] },
  { name: 'Used ABB IRB 6640 235kg Heavy Industrial', model: 'IRB 6640 235/2.55', brand: 'ABB', category: 'industrial-arm', tagline: 'Used heavy industrial robot. 235kg payload. Tested with warranty.', description: 'Used ABB IRB 6640 with 235kg payload, 2550mm reach. Tested with full diagnostics. Comes with IRC5 controller and 6-month warranty. Ideal for foundries, forging, and heavy machine tending.', price: 4800000, currency: 'USD', condition: 'used', year: 2015, location: 'Zamudio, Spain', specs: { payload_kg: 235, reach_mm: 2550, dof: 6, repeatability_mm: 0.05, weight_kg: 1310, controller: 'IRC5' }, tags: ['abb', 'used', 'heavy', 'foundry', 'industrial'] },
  { name: 'Techman TM5-700 Collaborative Robot', model: 'TM5-700', brand: 'Techman Robot', category: 'cobot', tagline: 'Compact 6kg cobot. Integrated vision system. TMflow software.', description: 'Techman TM5-700 Ôø?compact collaborative robot with built-in vision. 6kg payload, 700mm reach. TMflow software is intuitive for non-programmers. Used in 50+ countries for assembly and inspection.', price: 2200000, currency: 'USD', condition: 'new', year: 2024, location: 'Taoyuan, Taiwan', specs: { payload_kg: 6, reach_mm: 700, dof: 6, repeatability_mm: 0.05, weight_kg: 22, vision: 'integrated' }, tags: ['techman', 'tm', 'cobot', 'vision', 'taiwan'] },
  { name: 'Realman RM75-B 7-DOF Cobot Arm', model: 'RM75-B', brand: 'Realman', category: 'cobot', tagline: 'Ultra-low-cost 7-DOF cobot. 5kg payload. 610mm reach. ROS2 ready.', description: 'Realman RM75-B Ôø?7-DOF collaborative robot arm, an affordable alternative to high-end 7-DOF arms. 5kg payload, 610mm reach. ROS2 + MoveIt support. Open source SDK.', price: 380000, currency: 'USD', condition: 'new', year: 2024, location: 'Shenzhen, China', specs: { payload_kg: 5, reach_mm: 610, dof: 7, repeatability_mm: 0.05, weight_kg: 7.8, ros2: true, sdk: 'open' }, tags: ['realman', 'rm75', '7dof', 'cobot', 'affordable', 'ros2'] },
  { name: 'Used FANUC M-16iB 20kg Industrial Arm', model: 'M-16iB/20', brand: 'FANUC', category: 'industrial-arm', tagline: 'Used FANUC M-16iB. 20kg payload, 1667mm reach. R-30iA controller.', description: 'Used FANUC M-16iB with R-30iA controller. 20kg payload, 1667mm reach. Fully tested and inspected. Comes with 6-month warranty. Great value for high-payload applications.', price: 1850000, currency: 'USD', condition: 'used', year: 2012, location: 'Detroit, MI, USA', specs: { payload_kg: 20, reach_mm: 1667, dof: 6, repeatability_mm: 0.08, weight_kg: 295, controller: 'R-30iA' }, tags: ['fanuc', 'used', 'industrial', 'm-16ib', 'welding'] },
  { name: 'DJI Robomaster EP Core Educational Robot', model: 'Robomaster EP Core', brand: 'DJI', category: 'component', tagline: 'Educational ground robot. Mecanum wheels. 4WD. Python/ROS ready.', description: 'DJI Robomaster EP Core Ôø?the educational ground robot. Mecanum wheels for omnidirectional motion, 4WD, mechanical arm, gripper, infrared + depth sensors. Python + Scratch + ROS support. Popular in STEM education worldwide.', price: 75000, currency: 'USD', condition: 'new', year: 2024, location: 'Shenzhen, China', specs: { dof: 0, payload_kg: 1.5, weight_kg: 3.4, max_speed_ms: 1.6, ros2: true, mecanum: true }, tags: ['dji', 'robomaster', 'education', 'mecanum', 'stem'] },
];

const wikiSeeds = [
  { slug: 'ros-robot-operating-system', title: 'ROS Ôø?Robot Operating System', category: 'technology', excerpt: 'The de facto standard middleware for robotics. ROS 2 is the active development branch.', body: `# Robot Operating System (ROS)

ROS is an open-source robotics middleware suite. While not a real operating system, it provides services designed for a heterogeneous computer cluster such as hardware abstraction, low-level device control, implementation of commonly used functionality, message-passing between processes, and package management.

## ROS 1 vs ROS 2

ROS 1 (final release: ROS Noetic, EOL 2025) was based on a single-master architecture with XML-RPC. It worked but had limitations for production:
- Single point of failure in the ROS Master
- No real-time guarantees
- Poor support for multi-robot systems

ROS 2 (current: Jazzy Jalisco, Kilted Kaiju, Lyrical Luth LTS) is built on DDS (Data Distribution Service) and addresses these issues:
- No master node, peer-to-peer discovery
- Real-time capable
- Production-grade security
- Cross-platform: Linux, Windows, macOS, RTOS

## Major Distributions (as of 2026)

- **Lyrical Luth** (LTS, until 2031) Ôø?Ubuntu 26.04, Windows 11
- **Jazzy Jalisco** (LTS) Ôø?Ubuntu 24.04, Windows 10
- **Kilted Kaiju** (non-LTS) Ôø?for cutting-edge features

## Core Concepts

- **Nodes**: processes that perform computation
- **Topics**: named buses for async message passing (pub/sub)
- **Services**: synchronous request/reply
- **Actions**: long-running tasks with feedback and preemption
- **Parameters**: dynamic configuration

## The Ecosystem

ROS is supported by:
- Open Robotics / Open Source Robotics Foundation (OSRF)
- Industry: NVIDIA, Intel, Amazon (RoboMaker), Microsoft, Canonical
- Major hardware: Universal Robots, Clearpath, Husarion, ADLink, all Unitree, Fourier, AgiBot
- Most humanoid robots released 2024+ ship with ROS 2 support` },
  { slug: 'slam-simultaneous-localization-mapping', title: 'SLAM Ôø?Simultaneous Localization and Mapping', category: 'technology', excerpt: "The computational problem of building a map while tracking a robot's location in it.", body: `# SLAM Ôø?Simultaneous Localization and Mapping

SLAM is the computational problem of constructing or updating a map of an unknown environment while simultaneously keeping track of an agent's location within it. It is a foundational technology in mobile robotics.

## Approaches

### LiDAR SLAM
- **2D LiDAR**: gmapping, Hector SLAM, Karto SLAM Ôø?for ground robots
- **3D LiDAR**: LOAM, LIO-SAM, FAST-LIO2, HDL-Graph-SLAM Ôø?for 3D mapping
- Range finders give precise distance measurements but struggle with featureless walls

### Visual SLAM
- **Monocular**: ORB-SLAM3, DSO Ôø?single camera, scale ambiguous
- **Stereo**: S-PTAM, ORB-SLAM2 stereo
- **RGB-D**: RTAB-Map, ElasticFusion, KinectFusion Ôø?depth-aware
- **Visual-Inertial (VIO)**: VINS-Mono, OKVIS, ORB-SLAM3-VI Ôø?fused with IMU

### Modern Multi-Sensor
- **LIO-SAM / FAST-LIO2**: LiDAR + IMU tightly coupled
- **VINS-Fusion**: Visual + IMU + GPS
- **NVBLOX**: NVIDIA's GPU-accelerated 3D reconstruction

## The Loop Closure Problem

Recognizing previously visited places is the SLAM system's hardest challenge. When the robot returns to a known location, the system must correct accumulated drift. Methods:
- Bag-of-Words (DBoW2, DBoW3)
- NetVLAD (deep learning place recognition)
- Scan-context (LiDAR-specific)

## Production Reality

Real-world SLAM deployment requires:
- **Sensor calibration** (LiDAR-IMU, camera-IMU extrinsics)
- **Loop closure tuning** (false positives are catastrophic)
- **Robust front-ends** that handle dynamic obstacles
- **Multi-session mapping** for incremental updates
- **Long-term localization** for re-localization after hours/days` },
  { slug: 'cobots-collaborative-robots-safety', title: 'Collaborative Robots (Cobots) and ISO/TS 15066 Safety', category: 'standard', excerpt: 'Cobots work alongside humans. Safety standard ISO/TS 15066 defines force, speed, and contact limits.', body: `# Cobots and Safety Standards

A collaborative robot (cobot) is a robot designed for direct human-robot interaction in a shared workspace. Unlike traditional industrial robots, cobots do not require safety cages in collaborative operations.

## ISO/TS 15066 (2016)

The technical specification governing cobot safety. Key concepts:

### Four Collaborative Modes

1. **Safety-rated monitored stop** Ôø?Robot stops when human enters workspace
2. **Hand guiding** Ôø?Human physically guides the robot
3. **Speed and separation monitoring** Ôø?Robot slows based on human proximity
4. **Power and force limiting** Ôø?Robot limits force/pressure on contact (the famous "soft" cobot)

### Biomechanical Limits

ISO/TS 15066 specifies maximum allowable:
- **Quasi-static contact**: 140 N (chest), 65 N (face)
- **Transient contact**: 320 N (chest), 175 N (face)
- These limits are based on pain threshold studies, not injury

## Major Cobot Manufacturers

| Brand | Series | Payload Range | Note |
|---|---|---|---|
| Universal Robots | UR3e/UR5e/UR10e/UR20/UR30 | 3Ôø?0 kg | Market leader |
| FANUC | CRX series | 5Ôø?0 kg | Drag-to-teach |
| KUKA | LBR iiwa, LBR iisy | 7Ôø?4 kg | Sensitive, torque sensing every joint |
| ABB | GoFa, SWIFTI | 5Ôø?2 kg | High speed in collaborative mode |
| Techman | TM5/TM7/TM12/TM14 | 5Ôø?4 kg | Built-in vision |
| Omron | TM series | 5Ôø?2 kg | Same as Techman (OEM) |
| AUBO | i-series | 3Ôø?0 kg | Chinese cobot |
| JAKA | Zu, Mini, All-in-one | 1Ôø?8 kg | Affordable, China |
| Doosan | A, H, M series | 6Ôø?5 kg | Korea |
| Elite Robots | EC series | 3Ôø?2 kg | China |

## Why Cobots Took Over

- **Lower integration cost**: No safety fence, smaller footprint
- **Flexibility**: Easy redeployment
- **ROI**: Often <12 months for small businesses
- **Democratization**: Non-experts can program them` },
  { slug: 'unitree-g1', title: 'Unitree G1 Humanoid Robot', category: 'robot', excerpt: 'Compact humanoid. 43 DOF. From $17,990. The most affordable full-body humanoid.', body: `# Unitree G1

The G1 is Unitree Robotics' compact humanoid robot, released in 2024. It is the most affordable full-body humanoid robot on the market, starting from $17,990.

## Specifications

- **Height**: 1.27 m (Compact) / 1.73 m (EDU)
- **Weight**: ~35 kg
- **DOF**: 23 (Basic) / 43 (EDU)
- **Battery**: ~2 hours
- **Max speed**: 7.2 km/h
- **Compute**: Intel NUC or Jetson Orin (EDU)

## Variants

1. **G1 Basic** ($17,990) Ôø?23 DOF
2. **G1 Standard** ($22,000) Ôø?more joints
3. **G1 EDU** ($40,000+) Ôø?43 DOF, full sensors, force control

## Software Stack

- **Unitree SDK2** (C++ / Python)
- **ROS2 Jazzy** native support
- **Isaac Lab / MuJoCo** simulation
- **Isaac Gym** for RL training
- **LeRobot** integration (Hugging Face)

## Strengths

- Best price-to-capability ratio in humanoids
- Active developer community (10k+ GitHub stars for SDK)
- Multiple sensor options
- Robust locomotion
- Long battery life relative to size

## Community Resources

- Official: https://support.unitree.com
- ROS2 driver: github.com/unitree/unitree_ros2
- Isaac Lab: github.com/isaac-sim/IsaacLab` },
  { slug: 'humanoid-robotics-state-2026', title: 'Humanoid Robotics State of the Art 2026', category: 'technology', excerpt: "The state of humanoid robotics in 2026: companies, technology, market, what's working, what's hype.", body: `# Humanoid Robotics: State of the Art 2026

2025-2026 has been the inflection point. Humanoids are leaving the lab.

## Active Companies (Major)

| Company | Model | Status |
|---|---|---|
| Tesla | Optimus Gen 2 | Internal (8000+ units) |
| Figure AI | Figure 02 | Customer pilots (BMW) |
| Agility Robotics | Digit | Logistics pilots (Amazon, GXO) |
| Apptronik | Apollo | Industrial pilots (Mercedes, Google) |
| 1X Technologies | NEO | Beta consumer ($20k) |
| Unitree | H1, H2, G1 | For sale ($5kÔø?30k+) |
| Fourier | GR-1, GR-2 | For sale (China) |
| AgiBot | A2, G2, X2 | For sale (China) |
| UBTECH | Walker S2 | For sale (China) |
| Booster Robotics | T1, K1 | Education ($5k) |
| LimX Dynamics | CL-1, W1 | For sale (China) |

## Pricing Reality Check

- **Low-end humanoids** (Booster K1, Unitree R1): ~$5,000Ôø?7,000
- **Compact research** (Unitree G1, Fourier GR-2 Lite): $15,000Ôø?30,000
- **Full-size research** (Fourier GR-1, AgiBot A2): $30,000Ôø?100,000
- **Enterprise (RaaS)**: $5,000Ôø?25,000 / robot / month

## What Works in 2026

Ôø?Repetitive, structured industrial tasks
Ôø?Material handling in logistics
Ôø?Education and research
Ôø?Public demos

## What Doesn't (Yet)

Ôø?General-purpose home service
Ôø?Long-duration autonomous operation
Ôø?Complex dexterous manipulation
Ôø?All-terrain

## Technical Bottlenecks

1. Battery life: 2-6 hours typical, 8-10 needed for industrial shift
2. Dexterous hands: Active research, not yet production-ready
3. Reliability: 50,000+ hour MTBF needed for industrial ROI
4. Maintenance cost: 5-30Ôø?incident
5. Real-world data: Far less than internet/text data

## Investment

- 2025 humanoid funding: $2.3B+
- 2026 Q1 funding: $1.1B
- China: Êô∫ÂÖÉ, Fourier, Unitree, Èì∂Ê≤≥ÈÄöÁî®, ÊòüÂä®Á∫™ÂÖÉ, ÈÄêÈôÖÂä®Âäõ
- US: Figure, Apptronik, Agility, 1X, Physical Intelligence, Skild AI` },
  { slug: 'china-robotics-ecosystem', title: 'China Robotics Ecosystem in 2026', category: 'standard', excerpt: 'Why China is leading the humanoid race. Manufacturers, integrators, supply chain, government support.', body: `# China Robotics Ecosystem 2026

China is now the world's largest robotics market by both demand and supply.

## By the Numbers

- **Industrial robot installations**: 290,000+ units in 2024 (54% of global)
- **Service robot market**: $15B+ in 2025
- **Humanoid funding**: $3.5B+ in 2024-2025 alone
- **Patents filed**: 60% of global robotics patents

## Major Chinese Humanoid Companies

### Êô∫ÂÖÉÊú∫Âô®Ôø?(AgiBot)
- Founded 2023
- ËøúÂæÅ A2 / G2 / X2
- Strong RaaS (rent-a-humanoid) push

### ÂÇÖÂà©Ôø?(Fourier Intelligence)
- Founded 2015, originally rehabilitation
- GR-1, GR-2 humanoids
- Strong force control heritage

### ÂÆáÊ†ëÁßëÊäÄ (Unitree)
- Founded 2017
- Go2, B2 quadrupeds; G1, H1, H2 humanoids
- Most affordable: $5kÔø?30k range

### ‰ºòÂøÖÔø?(UBTECH)
- Founded 2012, listed HKEX
- Walker S2 (industrial), Walker X
- First to deploy in BYD factory

### Èì∂Ê≤≥ÈÄöÁî® (Galbot)
- Founded 2023
- Galbot G1
- Embodied AI focus

## Why China Wins

1. **Supply chain density**: Components within 100km radius
2. **Speed of iteration**: 3-month design cycles
3. **Manufacturing partnerships**: BYD, Foxconn, CATL as first customers
4. **Government support**: National 14th Five-Year Plan prioritizes robotics
5. **Talent**: Tsinghua, BIT, Zhejiang, SJTU graduate 50,000+ robotics engineers/year
6. **Cost**: Salaries 1/3 to 1/2 of US` },
  { slug: 'legged-robot-locomotion', title: 'Quadruped & Bipedal Locomotion', category: 'technology', excerpt: 'How do legged robots walk? From ZMP to RL. A deep dive into gait control.', body: `# Legged Robot Locomotion

Walking is one of the hardest problems in robotics. Unlike wheeled robots, legged systems must manage:
- Discrete contact points (feet)
- Underactuation (cannot directly control all DOF)
- Stability on uneven terrain
- Energy efficiency

## Historical Approaches

### Zero Moment Point (ZMP)
Used by Honda ASIMO, most early humanoids. Computes a point on the ground where net moment = 0. If ZMP stays inside the support polygon (foot area), the robot is stable. Simple but limited to flat ground and slow walking.

### Whole-Body Control (WBC)
Combines multiple objectives (posture, contact, momentum) into a single optimization. Used in modern humanoids (Boston Dynamics Atlas, Agility Digit, AgiBot, Fourier GR-1). Enables dynamic balance.

### Model Predictive Control (MPC)
Predicts future state over a short horizon and optimizes control inputs. Widely used in quadrupeds (ANYbotics, MIT Mini Cheetah). Can handle uneven terrain.

## The Deep Learning Revolution

### Reinforcement Learning
- **Sim-to-Real**: Train in Isaac Gym / MuJoCo, transfer to real hardware
- Used by Unitree, AgiBot, Fourier
- Domain randomization handles the sim-to-real gap
- Sample-efficient algorithms (PPO, SAC) train in hours on GPU

### Imitation Learning
- **Behavior cloning**: Learn from teleoperated demonstrations
- **DAgger**: Interactive corrections

### Diffusion Policies
- New (2024-2025) for dexterous manipulation
- Unitree G1 + LEAP Hand + diffusion policy = state-of-the-art

## Open-Source Quadrupeds

- **MIT Mini Cheetah** Ôø?open hardware + software
- **Stanford Pupper / Pupper V2** Ôø?affordable, educational
- **Open Dynamic Robot Initiative** Ôø?Solo, Thor
- **Unitree Go1/Go2** Ôø?closed hardware, open SDK
- **ANYbotics ANYmal** Ôø?research platform` },
  { slug: 'ros2-nav2', title: 'ROS 2 Nav2 Ôø?Autonomous Navigation Stack', category: 'tutorial', excerpt: 'How to set up autonomous navigation on your ROS 2 robot. From maps to obstacle avoidance.', body: `# ROS 2 Nav2 Tutorial

Nav2 is the ROS 2 navigation stack. It plans paths, controls the robot, and recovers from obstacles.

## Prerequisites

- ROS 2 (Jazzy or Kilted)
- A robot (real or simulated)
- TF tree of your robot
- A map (created with slam_toolbox or pre-built)

## Installation

\`\`\`bash
sudo apt install ros-jazzy-navigation2 ros-jazzy-nav2-bringup
\`\`\`

## Launching with a Pre-built Map

\`\`\`bash
ros2 launch nav2_bringup bringup_launch.py \\
  map:=/path/to/your_map.yaml \\
  use_sim_time:=True
\`\`\`

## Behavior Trees

Nav2 uses behavior trees for high-level decision making. The default is \`navigate_w_recovery.xml\`. Custom trees can replace any node.

## Costmaps

- **Local costmap**: 3m √ó 3m around the robot
- **Global costmap**: Full map

## Common Pitfalls

1. **TF tree broken** Ôø?most common cause
2. **Map scale wrong** Ôø?units must be meters
3. **Footprint too small** Ôø?robot clips obstacles
4. **Inflation radius too small** Ôø?robot drives too close
5. **Recovery behaviors disabled** Ôø?robot gets stuck forever

## Production Tips

- Use SLAM Toolbox for live mapping
- Use AMCL for localization
- Tune inflation_radius for your platform
- Use caution zones in dynamic environments
- Test recovery behaviors explicitly` },
  { slug: 'vla-vision-language-action-models', title: 'VLA Ôø?Vision-Language-Action Models', category: 'technology', excerpt: 'The hottest trend in robot learning. LLMs that output robot actions, end-to-end.', body: `# VLA Ôø?Vision-Language-Action Models

The 2024-2025 paradigm shift in robot learning. Inspired by LLMs, VLA models take camera images + language instructions and output robot actions directly.

## Why VLA?

Traditional robot learning has two phases:
1. **Perception**: Object detection, pose estimation
2. **Control**: Pick-and-place planner

VLA combines them into a single end-to-end model. Pros:
- No hand-engineered features
- Generalizes across tasks
- Inherits LLM knowledge
- Single model for many tasks

## Major VLA Models

### Google DeepMind
- **RT-2** (2023) Ôø?first major VLA
- **RT-X / Open X-Embodiment** (2023) Ôø?multi-embodiment
- **RT-H** (2024) Ôø?language-augmented

### Physical Intelligence
- **œÄ0** (2024) Ôø?cross-embodiment pretraining
- **œÄ0.5** (2025) Ôø?VLM backbone, strong generalization

### NVIDIA
- **GR00T N1** (2024) Ôø?generalist robot foundation model
- **GR00T N1.5** (2025) Ôø?improved data scaling
- **GR00T N1.7** (2025) Ôø?multi-embodiment

### Other
- **OpenVLA** (2024) Ôø?open-source 7B
- **Octo** (2024) Ôø?UC Berkeley
- **Hugging Face LeRobot** Ôø?community models

## Architecture Pattern

\`\`\`
Image_1 ... Image_k
    Ôø?Vision Encoder (ViT, SigLIP, DINOv2)
    Ôø?    + ‚Üê‚îÄ‚îÄ Language Tokens
    Ôø?LLM Backbone (Llama, Qwen, Gemma)
    Ôø?Action Tokens (continuous or discretized)
    Ôø?Robot Actions (joint torques, end-effector pose, etc.)
\`\`\`

## Failure Modes

- **Out-of-distribution**: New objects, lighting, scenes
- **Long-horizon**: Tasks >30 seconds
- **Contact-rich**: Force control, manipulation in clutter
- **Multi-step reasoning**` },
  { slug: 'robot-graspers-end-effectors', title: 'Robot Grippers and End-Effectors', category: 'technology', excerpt: 'The end of a robot arm matters more than the arm itself. Types: grippers, suction, magnetic, dexterous hands.', body: `# Robot Grippers and End-Effectors

The end-effector is the device at the end of a robotic arm that interacts with the environment. In many applications, choosing the right gripper matters more than choosing the arm.

## Categories

### Mechanical Grippers
- **Parallel jaw** Ôø?most common, simple, 2-finger
- **Angular** Ôø?for round objects
- **3-finger centric** Ôø?Schunk, OnRobot
- **Adaptive** Ôø?uses compliance to grip irregular shapes (DH-Robotics, Robotiq)

### Vacuum / Suction
- Single cup, multi-cup, bellows
- Ideal for smooth, flat surfaces
- Examples: Piab, Schmalz, OnRobot VGP20

### Magnetic
- For ferrous materials
- Very fast cycle times
- Limited to magnetic objects

### Dexterous Hands (multi-finger)
- **5-finger anthropomorphic** Ôø?Shadow Hand, SVH
- **3-finger** Ôø?BarretHand, LEAP Hand
- **Underactuated** Ôø?simpler control, robust
- **Tendon-driven** Ôø?biomimetic

## Dexterous Hand Projects (2025-2026)

- **LEAP Hand v2** Ôø?$200, 8-DOF, <2h assembly
- **Aero Hand Open** Ôø?tendon-driven, $300
- **Amazing Hand** Ôø?fully integrated, $250
- **ALARIS Hand** Ôø?non-back-drivable, $400
- **RUKA Hand** Ôø?NYU, 15-DOF, $1300
- **RAPID Hand** Ôø?Sun Yat-sen, 20-DOF
- **ORCA Hand** Ôø?ETH Zurich, 17-DOF
- **BiDexHand v4** Ôø?16-DOF, VR teleop` },
  { slug: 'sim-to-real-transfer', title: 'Sim-to-Real Transfer for Robot Learning', category: 'technology', excerpt: 'Train in simulation, deploy on real robots. The key to scaling robot learning.', body: `# Sim-to-Real Transfer

The promise of robot learning: train policies in simulation, deploy on real robots. In practice, the "reality gap" is brutal.

## Why Simulation?

- **Speed**: 1000x faster than real time
- **Safety**: No robot damage
- **Scale**: Run 1000s of parallel envs on one GPU
- **Cost**: $0 vs. $100s of robot time

## Sim Platforms

- **Isaac Lab** (NVIDIA) Ôø?GPU-accelerated, photorealistic, RTX rendering
- **MuJoCo** (Google DeepMind) Ôø?fast physics, contact-rich
- **PyBullet** Ôø?easy to use, good for quick experiments
- **Gazebo Sim** (Ignition) Ôø?ROS-native, full sensor suite
- **Genesis** Ôø?new (2024), 1000x faster than Isaac Lab for some tasks

## The Reality Gap

Policies trained in simulation often fail on real robots due to:
- **Dynamics mismatch**: friction, mass, motor dynamics
- **Sensor noise**: camera, LiDAR, IMU
- **Latency**: actuator delays
- **Contact modeling**: soft bodies, deformable

## Techniques

### Domain Randomization
Randomize simulation parameters during training:
- Friction, mass, motor gains
- Lighting, textures
- Sensor noise

### Domain Adaptation
- **CycleGAN**: Translate real images to sim style
- **System identification**: Tune sim to match real
- **Real2Sim2Real**: Build sim from real data

## Success Stories

- **OpenAI Rubik's cube hand** (2019) Ôø?domain randomization
- **ANYmal parkour** (ETH) Ôø?domain adaptation
- **Unitree G1 walking** Ôø?Isaac Lab + DR
- **Google RT-2 / RT-X** Ôø?large-scale robot data + VLM

## Open Datasets

- **Open X-Embodiment** (Google, 2023-2024) Ôø?60+ robot datasets unified
- **RoboNet** Ôø?multi-robot manipulation
- **Bridge Data** Ôø?language-conditioned manipulation` },
  { slug: 'ur-universal-robots-ecosystem', title: 'Universal Robots Ecosystem & UR+', category: 'brand', excerpt: 'The cobot pioneer. UR+ certification program, PolyScope, URScript, and the largest cobot app store.', body: `# Universal Robots Ecosystem

Founded 2005 in Odense, Denmark. The first commercial cobot company. Now owned by Teradyne.

## Product Line

- **UR3e** Ôø?3kg payload, 500mm reach Ôø?benchtop
- **UR5e** Ôø?5kg payload, 850mm reach Ôø?the classic
- **UR10e** Ôø?12.5kg payload, 1300mm reach Ôø?heavy
- **UR20** Ôø?20kg payload, 1750mm reach Ôø?first long-reach
- **UR30** Ôø?30kg payload, 1300mm reach Ôø?heaviest

## Software

### PolyScope
Touchscreen interface on the teach pendant. 5.x is the current version.

### URScript
UR's scripting language (Python-like). Run on the controller, real-time.

### RTDE (Real-Time Data Exchange)
TCP protocol for streaming I/O. Used by 3rd party drivers. 500 Hz max frequency.

## UR+ Program

UR+ is the app store / certification program:
- **Certified grippers**: OnRobot, Schunk, Robotiq, DH-Robotics, Piab
- **Vision systems**: Cognex, Keyence, Zivid, Photoneo
- **Software**: Robotiq Wrist Camera, Vention
- **Force/torque**: OnRobot, Robotiq

## ROS Driver

Official ROS 2 driver: \`ur_robot_driver\`
- \`ur_description\` for URDF
- \`ur_moveit_config\` for MoveIt2
- \`ur_controllers\` for ros2_control

## Why UR Won

- First-mover advantage in cobots
- Open ecosystem (UR+, ROS, URScript)
- Strong documentation
- Global support network
- Conservative, reliable engineering` },
  { slug: 'open-source-robotics-survey', title: 'Open-Source Robotics: A 2026 Survey', category: 'tutorial', excerpt: 'The best open-source robotics projects you can fork, build, and learn from. From humanoids to swarm.', body: `# Open-Source Robotics 2026: A Survey

The open-source robotics ecosystem has exploded.

## Humanoids (Open Hardware)

### Microban (Rhoban / LaBRI)
- 30cm tall, $550-600 total
- 19 Dynamixel servos, Raspberry Pi Zero 2W
- 100% 3D-printable
- Best for: learning, education

### ROBOTO_ORIGIN (RoboParty / Shanghai)
- 4-month prototype from scratch
- Taobao-procurable
- ROS2 + Isaac Lab

### Otto DIY
- 11cm biped, $50
- Arduino Nano, 4 servo motors
- 2-hour build time

## Quadrupeds

### Stanford Pupper / Pupper V2
- $500-1000 BOM
- MIT Cheetah-derived gait

### Open Dynamic Robot Initiative
- Solo (12-DOF), Thor (13-DOF)
- Research-grade

### Unitree Go2 (closed hardware, open SDK)
- $2,800 retail
- Best price/perf

## Arms

### myCobot 280 (Elephant Robotics)
- $999, Raspberry Pi 4B
- 6-DOF, 250g payload
- Open Python + ROS2

### Realman RM75
- 7-DOF, $3,800
- ROS2 + MoveIt2

## Hands (Dexterous)

### LEAP Hand v2
- 8-DOF, $200
- <2h assembly
- RL-ready, MuJoCo sim

### Amazing Hand (Pollen Robotics)
- 8-DOF, $250
- All-integrated

### Aero Hand Open
- Tendon-driven, $300
- 7 motors, 16 joints

### ORCA Hand (ETH)
- 17-DOF
- Pop-out joints (self-recovering)

### RUKA Hand (NYU)
- 15-DOF, $1,300
- Strong force capability

### RAPID Hand (Sun Yat-sen)
- 20-DOF
- Multi-modal sensing

## Software Stacks

### ROS 2 (Jazzy, Kilted)
- The de facto standard

### Isaac Lab (NVIDIA)
- GPU-accelerated RL

### MuJoCo (Google DeepMind)
- Fast physics

### Genesis (2024)
- 1000x faster than Isaac Lab for some tasks

## Data

### Open X-Embodiment
- 60+ datasets unified
- 2M+ trajectories

### LeRobot (Hugging Face)
- Open robot learning
- ALOHA, SO-100, Koch arms` },
  { slug: 'robotics-investment-landscape-2026', title: 'Robotics Investment Landscape 2026', category: 'standard', excerpt: 'Where the money is going. Embodied AI, humanoids, software, and the funding slowdown.', body: `# Robotics Investment Landscape 2026

After the 2024-2025 surge, robotics funding is consolidating.

## 2025 Totals

- **Global robotics funding**: $12.4B (down 18% from 2024 peak)
- **Humanoid-specific**: $2.3B (up 35%)
- **Embodied AI (software)**: $1.8B (up 80%)
- **Industrial automation**: $3.2B (down 25%)
- **Service robots**: $1.1B (flat)

## Top Funded Companies (Humanoids, 2025-2026)

1. **Figure AI** Ôø?$2.0B raised (Series B), $40B valuation
2. **Apptronik** Ôø?$700M Series A
3. **Physical Intelligence** Ôø?$600M Series B, $5B valuation
4. **Skild AI** Ôø?$300M Series B
5. **1X Technologies** Ôø?$200M Series B (OpenAI-led)
6. **Agility Robotics** Ôø?$150M extension
7. **Sanctuary AI** Ôø?$80M extension
8. **Unitree** Ôø?$80M (private placement)
9. **Fourier Intelligence** Ôø?$200M Series C
10. **AgiBot** Ôø?$300M+ (state-backed)

## Where Smart Money Goes Now

1. **Software-only** Ôø?6+ month ROI vs. 5+ years for hardware
2. **Components** Ôø?sensors, actuators, force/torque
3. **Data platforms** Ôø?telemetry, training data marketplaces
4. **Domain-specific** Ôø?welding cobots, food service robots
5. **Simulation / dev tools** Ôø?Isaac Lab, MuJoCo, Genesis enablers
6. **Surgical / medical** Ôø?high value, regulatory moat

## The Maturation Phase

- Acquisitions starting: bigger players buying startups
- Profitable companies: Teradyne (UR parent), Symbotic, AutoStore
- Unprofitable: most humanoids, awaiting 2027+ revenue scale

## The China Factor

- China robotics funding: $5.2B in 2025
- US: $4.8B, Europe: $1.5B
- China has 2x more active robotics companies

## Predictions for 2026-2027

- **M&A wave**: Hardware incumbents (ABB, KUKA, Yaskawa) buying AI startups
- **First IPO**: Physical Intelligence or Figure within 24 months
- **Funding downshift**: Humanoid funding may drop 30-50% from 2025 peak
- **Bifurcation**: Winners get all the capital; the rest pivot or fold` },
  { slug: 'cobots-china-2026', title: 'Chinese Cobot Makers in 2026', category: 'standard', excerpt: 'JAKA, AUBO, Dobot, Realman, Elite. The new wave of affordable cobots.', body: `# Chinese Cobot Makers 2026

China now produces more cobots than the rest of the world combined.

## Market Context

- **2024 Chinese cobot shipments**: 45,000+ units
- **2025 forecast**: 65,000 units
- **Chinese cobot makers**: 30+ active
- **Pricing**: 30-50% below UR/FANUC equivalents

## Major Players

### ËäÇÂç° (JAKA Robotics)
- Founded 2014, Shanghai
- Models: Zu 3/5/7/12/18, Mini, All-in-one
- Payload range: 1-18 kg
- Pricing: $1,500-15,000
- 100,000+ units deployed globally

### ÈÅ®Âçö (Aubo Robotics)
- Founded 2014, Beijing
- Models: i3, i5, i7, i10, i16, i20
- Pricing: $2,000-18,000
- Strong reputation

### Ë∂äÁñÜ (DOBOT / Realman)
- Founded 2015, Shenzhen
- Models: MG400, M1 Pro, CR series
- Best known for MG400 (desktop, $1,500)
- 100,000+ units shipped (largest by volume)

### ËâæÂà©Ôø?(Elite Robots)
- Founded 2016, Shanghai
- Models: EC series (3, 6, 12 kg)
- Pricing: $1,800-8,000
- Fast-growing, EU/US focus

### ÊÄùÁÅµ (Agile Robots)
- Founded 2018, Beijing
- Founded by Wyatt Newman (CMU)
- Diana 7 cobot
- Premium positioning

### ÈùûÂ§ï (Flexiv)
- Founded 2016, Shenzhen
- Adaptive robots with high force control
- $30k+ range
- Premium positioning

## What Sets Chinese Cobots Apart

1. **Cost**: 30-50% cheaper than UR equivalents
2. **Speed**: Faster than UR in collaborative mode
3. **Compact form factors**: Desktop cobots like MG400
4. **Ecosystem integration**: Pre-integrated vision
5. **Local support**: Strong in Asia

## Limitations

- Software ecosystem smaller than UR+
- Documentation often Chinese-only
- Less mature force control than KUKA LBR
- Brand recognition lower in EU/US` },
  { slug: 'kuka-kr-c5', title: 'KUKA KR C5 Controller', category: 'robot', excerpt: 'The latest KUKA robot controller. Faster, more secure, ready for Industry 4.0.', body: `# KUKA KR C5 Controller

The KR C5 is KUKA's fifth-generation robot controller, replacing the KR C4. Released in 2022, it's the current standard for new KUKA robots.

## Key Improvements over KR C4

- **Performance**: 30% faster motion planning
- **Cycle time**: Reduced by 15% on typical paths
- **Energy efficiency**: 20% lower power consumption
- **Security**: Hardware security module, secure boot
- **Connectivity**: Native OPC UA, MQTT, gRPC
- **AI-ready**: GPU acceleration option

## Compatibility

- Compatible with KR AGILUS, KR IONTEC, KR QUANTEC, KR FORTEC
- Forward compatible with KR C4 programs (mostly)
- Backward compatible with KRL scripts (with minor adjustments)

## Software

- **KUKA.SystemSoftware 8.7** or later
- **KUKA.PLC** for direct PLC integration
- **KUKA.RobotSensorInterface** for force control
- **KUKA.ForceTorqueControl** for assembly
- **iiQKA.OS 2** Ôø?the new unified OS
- **iiQWorks** Ôø?engineering suite
- **KUKA.Connect** Ôø?cloud-based analytics
- **ROS 2 driver** Ôø?community-maintained, official option in 2024

## Security Notes (CVE 2025)

A CVE in KSS < 8.7 allowed unauthenticated remote access. Always update to 8.7+ and enable network segmentation.` },
  { slug: 'robot-safety-failures-pitfalls', title: 'Robot Safety: Common Failures & Pitfalls', category: 'tutorial', excerpt: 'Real-world lessons from robot deployments. What goes wrong, and how to prevent it.', body: `# Robot Safety: Lessons from the Field

Robots fail in interesting ways. Here are the most common pitfalls.

## Mechanical Failures

### Cable wear (industrial arms)
J3, J4, J5 cables wear fastest. Inspect every 2000 hours. Replace at 5000 hours.

### Wrist damage
Tool crashes deform the wrist casting. Often invisible. Run backlash test.

### Reducer degradation
Backlash, noise, vibration. RV reducers have 20,000 hour life.

## Electrical Failures

### Encoder battery (FANUC, KUKA, ABB)
Most controllers have absolute encoder batteries. Replace every 3 years proactively. Cost: $50. Cost of failure: $5,000+.

### Teach pendant cable
Most damaged cable. Strain relief and routing matter.

## Software Failures

### Path errors
- Singularity approach (6-DOF arms) Ôø?joint speeds can spike to infinity
- Out-of-reach destinations Ôø?silent error in many controllers
- Wrong UFRAME / UTOOL Ôø?robot moves to wrong location

### Emergency stop recovery
Some controllers drop into "manual recovery" mode after E-stop.

## Human Factors

### Complacency
After a robot runs for 6 months, operators stop seeing it as dangerous. They reach into the workspace during operation. Lock-out tag-out discipline is essential.

### Bypass
Operators bypass safety interlocks to speed up. Don't enable this.

### Inadequate training
Most robot accidents involve untrained or partially trained operators.

## Cybersecurity

### Network exposure
Many industrial robots are now network-connected. Default passwords. Unpatched CVEs.

### Segmentation
Never put robots on the same network as corporate IT.

## The 80/20 Rule

80% of failures come from:
1. Operator error (40%)
2. Mechanical wear (25%)
3. Electrical issues (15%)` },
];

const questionSeeds = [
  { title: 'How do I control Unitree G1 with ROS2 Jazzy?', tags: ['unitree', 'g1', 'ros2', 'humanoid', 'sdk'], voteCount: 42, answerCount: 2, viewCount: 1820, body: `I just got a Unitree G1 EDU and I'm trying to set up ROS2 control. I've installed Unitree SDK2 and the ros2 driver, but I'm getting DDS domain mismatches. 

Specifically:
- Unitree SDK uses Cyclone DDS by default with domain 0
- I want to use Fast DDS for ROS2
- The robot publishes joint states on a different topic than the ros2_control expects

What's the recommended setup for ROS2 Jazzy + G1? Has anyone gotten ros2_control working with the actual joints?` },
  { title: 'Best 6-DOF cobot for under $25k with ROS2 support?', tags: ['cobot', 'ros2', 'recommendation', 'budget'], voteCount: 38, answerCount: 3, viewCount: 2150, body: `I'm a small automation shop looking for a 6-DOF cobot with:
- 5+ kg payload
- 800+ mm reach
- Native ROS2 support (Jazzy)
- Force/torque sensing
- Under $25,000

Considered UR5e, FANUC CRX-10iA, JAKA Zu 7, Realman RM75, AUBO i5, Techman TM5-700. What would you recommend for a 5-year ROI calculation?` },
  { title: 'KUKA KR 16 R1610 E-stop recovery procedure?', tags: ['kuka', 'krc4', 'e-stop', 'industrial'], voteCount: 27, answerCount: 1, viewCount: 980, body: `After an external E-stop, my KUKA KR 16 R1610 is stuck in "Operator Safety Open" mode. I can jog in T1 but cannot start a program. 

The teach pendant shows:
- $OV_PRO = 10% (overridden to 10%)
- Operator Safety = OPEN
- Drives = OFF (cannot enable)

I've tried acknowledge E-stop, reset Operator Safety, power cycle. Nothing works. The manual is unhelpful. What am I missing?` },
  { title: 'Sim-to-Real gap for quadruped locomotion Ôø?best practices?', tags: ['sim2real', 'isaac-lab', 'quadruped', 'rl', 'locomotion'], voteCount: 51, answerCount: 2, viewCount: 3450, body: `Training a quadruped (custom 12-DOF design) in Isaac Lab with PPO. Sim works great, but real robot falls over after 5-10 steps. 

Domain randomization: Friction 0.5-1.2, Mass ¬±20%, Motor gains ¬±30%, Joint damping ¬±50%, Actuator latency 0-20ms, IMU noise realistic.

Real robot has the same URDF and motor specs. But performance gap is huge. Anyone solved this? Should I: System ID more carefully, adversarial DR, collect real-world data, or use a different algorithm?` },
  { title: 'URDF vs MJCF Ôø?which to use for new humanoid?', tags: ['urdf', 'mjcf', 'mujoco', 'isaac-lab', 'humanoid'], voteCount: 35, answerCount: 2, viewCount: 1620, body: `I'm building a custom humanoid (similar to Unitree G1) and need to choose between URDF (for ROS/Gazebo) and MJCF (for MuJoCo/Isaac Lab).

URDF pros: ROS native, ros2_control, MoveIt2, more existing tools, standard in academic.
MJCF pros: Faster simulation, better contact modeling, native to MuJoCo/Isaac.

Is there a way to use both? I'm planning Isaac Lab for RL training and need the sim to deploy policies on real robot (ROS2 control).` },
  { title: 'How to integrate LEAP Hand with ROS2 + MoveIt2?', tags: ['leap-hand', 'moveit', 'ros2', 'dexterous', 'manipulation'], voteCount: 22, answerCount: 1, viewCount: 870, body: `I have a LEAP Hand v2 (8-DOF) and want to control it with MoveIt2 in ROS2 Jazzy. The URDF is published, but MoveIt Setup Assistant doesn't quite work with the leap_hand repo.

Issues:
1. Self-collision: thumb vs palm, fingers hitting each other
2. Planning group: how to structure 8 joints?
3. Gripper action interface: how to send "grasp" commands?` },
  { title: 'Force-controlled assembly with Universal Robots UR5e + Robotiq FT-300', tags: ['ur', 'force-control', 'assembly', 'robotiq', 'impedance'], voteCount: 31, answerCount: 2, viewCount: 1340, body: `Using UR5e + Robotiq FT-300 for force-controlled peg-in-hole. The force values are noisy (15-20 N peak-to-peak) and the robot oscillates.

Setup: Force mode with force_mode() URScript, Stiffness 500 N/m, Damping 50 Ns/m, Force threshold 5N, Speed 10 mm/s.

The 15-20 N noise is from the sensor. How do I filter? Also, when contact happens, the robot "fights" the constraint. What's the right impedance tuning?` },
  { title: 'Boston Dynamics Spot vs Unitree Go2 Pro for university research?', tags: ['spot', 'go2', 'quadruped', 'research'], voteCount: 44, answerCount: 3, viewCount: 1980, body: `University research lab budget: ~$200k for a quadruped platform.

Options: Spot Explorer $150k, Unitree Go2 Pro $2,800, ANYbotics ANYmal C $200k+, MIT Mini Cheetah custom, Stanford Pupper $1k.

For research on multi-agent coordination, outdoor navigation, long-duration autonomy, sensor integration.

The cost difference is 50x. Is Spot worth the premium? Or do we get 4-5 Unitree Go2s for the same money?` },
  { title: 'Isaac Lab vs MuJoCo vs Genesis for humanoid RL training?', tags: ['isaac-lab', 'mujoco', 'genesis', 'rl', 'benchmark', 'humanoid'], voteCount: 39, answerCount: 2, viewCount: 2780, body: `Training a humanoid locomotion policy. Have tried:
- Isaac Lab: Best GPU perf (RTX 4090, ~50k envs)
- MuJoCo: Fast, contact-rich, no GPU acceleration on same scale
- Genesis (new, 2024): Claims 100x faster than Isaac, but immature

Performance from my benchmarks:
- Isaac Lab: 30,000 steps/sec on RTX 4090
- MuJoCo: 8,000 steps/sec CPU
- Genesis: 80,000+ steps/sec

For training a locomotion policy, should I switch to Genesis?` },
  { title: 'AGV vs AMR Ôø?which to deploy in warehouse picking?', tags: ['agv', 'amr', 'warehouse', 'logistics'], voteCount: 28, answerCount: 2, viewCount: 1240, body: `Warehouse: 50,000 sq ft, 800 SKUs, e-commerce fulfillment. Need to deploy mobile robots for picking assistance.

AGV: Fixed path via magnetic tape/QR. $15k/unit. Predictable but inflexible.
AMR: SLAM-based, $30-80k/unit. Flexible but complex.

Vendors: Geek+, Quicktron, Hai Robotics, Locus Robotics, 6 River Systems, Fetch Robotics.

For 24/7 operation, 3-5 year ROI, what should we pick?` },
  { title: 'Best way to add force/torque control to a hobby servo arm?', tags: ['force-control', 'hobby', 'servo', 'compliance', 'tactile'], voteCount: 19, answerCount: 1, viewCount: 720, body: `I have a 6-DOF arm built from Feetech STS3215 servos. The arm has no force feedback at the joint level.

I want to add force/torque control for compliant behavior. Options:
1. Add current sensing (INA219 + shunt) per joint
2. Add F/T sensor at the wrist
3. Add tactile sensors on the gripper

For a learning platform, what's the best approach?` },
  { title: 'DDS domain for multi-robot system Ôø?best practice?', tags: ['dds', 'multi-robot', 'ros2', 'architecture', 'fleet'], voteCount: 25, answerCount: 1, viewCount: 940, body: `Running 10 robots in a warehouse, all on same physical network. Need to ensure:
1. Robots don't see each other's topics
2. Fleet manager sees all
3. Debugging is possible

Current setup: each robot on different domain. But cross-domain DDS is awkward.

Should I use: Different domains (current), Different DDS implementations per robot, Topic namespacing, ROS_DOMAIN_ID per robot?` },
  { title: 'ROS 2 on Windows Ôø?production viable in 2026?', tags: ['ros2', 'windows', 'production', 'dds', 'cybersecurity'], voteCount: 18, answerCount: 1, viewCount: 540, body: `Evaluating ROS 2 Jazzy on Windows 11 for a customer-facing product. Need long-term support, reliable DDS, real-time, industrial cybersecurity. Production readiness?` },
  { title: 'Fourier GR-1 vs Unitree G1 for embodied AI research?', tags: ['fourier', 'unitree', 'g1', 'humanoid', 'embodied-ai', 'research'], voteCount: 33, answerCount: 2, viewCount: 2210, body: `Embodied AI lab, budget ~$100k for a humanoid platform.

Options: Fourier GR-1 $50k, Unitree G1 EDU $40k, Fourier GR-2 $80k, AgiBot A2 $60k, Apptronik Apollo (not for sale yet).

For research on whole-body manipulation, dexterous hand skills, long-horizon tasks, multi-modal LLMs + robots.

Which is best?` },
  { title: 'Tendon-driven vs quasi-direct-drive (QDD) for robot joints?', tags: ['qdd', 'tendon', 'joint', 'design', 'actuator'], voteCount: 26, answerCount: 1, viewCount: 1180, body: `Designing a custom arm. Two options for joint actuation:

Tendon-driven: Like LEAP Hand, RUKA. Decoupled motor and joint, higher compliance. But: cable stretch, friction, harder to control. Good for hand-like kinematics.

Quasi-Direct-Drive (QDD): Like Unitree, MIT Mini Cheetah. Motor + reducer + encoder in one unit, low gear ratio. High torque, low friction. Good for dynamic locomotion.

For a 7-DOF arm that needs to be BOTH precise AND dynamic, which?` },
];

const answerSeeds = [
  { questionIdx: 0, body: `For Unitree G1 + ROS2 Jazzy, the standard setup is:

\`\`\`bash
# 1. Use Cyclone DDS for both Unitree SDK and ROS2
export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp
export CYCLONEDDS_URI=file:///etc/cyclonedds.xml

# 2. Configure cyclonedds.xml
<?xml version="1.0" encoding="UTF-8" ?>
<CycloneDDS>
  <Domain id="0">
    <General>
      <Interfaces>
        <NetworkInterface autodetermine="true" priority="default" />
      </Interfaces>
    </General>
  </Domain>
</CycloneDDS>

# 3. Use the ros2_control config from unitree_ros2 repo
ros2 launch unitree_ros2 g1_ros2_control.launch.py
\`\`\`

The key issue is the joint name mapping. Unitree's G1 has these joints:
- left_hip_pitch_joint, left_hip_roll_joint, left_hip_yaw_joint
- left_knee_joint, left_ankle_pitch_joint, left_ankle_roll_joint
- right_hip_pitch_joint (mirror)
- waist_yaw_joint, waist_roll_joint, waist_pitch_joint
- left_shoulder_pitch_joint, left_shoulder_roll_joint, left_shoulder_yaw_joint
- left_elbow_joint
- left_wrist_roll_joint, left_wrist_pitch_joint, left_wrist_yaw_joint
- (mirror for right arm)

Make sure your URDF uses these exact names.`, voteCount: 28, isAccepted: true },
  { questionIdx: 0, body: `I also struggled with this. The community-maintained fork at \`github.com/unitree/unitree_ros2\` (master branch) has the most up-to-date config. The Jazzy branch is recommended.

Also, the launch file differs between G1 variants:
- G1 Basic: g1_basic_ros2_control.launch.py
- G1 Standard: g1_standard_ros2_control.launch.py
- G1 EDU: g1_edu_ros2_control.launch.py

The wrist joint names changed between G1 firmware versions. If your SDK is 2.1+ but the launch expects 1.x, you'll see "joint not found" errors.`, voteCount: 14, isAccepted: false },
  { questionIdx: 1, body: `For your requirements (5+ kg, 800+ mm reach, ROS2 native, F/T, <$25k):

**Realman RM75** ($3,800) Ôø?7-DOF, 5kg, 610mm reach, ROS2 + MoveIt2 native. But 610mm reach is less than 800mm.

**JAKA Zu 7** ($5,000-7,000) Ôø?Solid industrial choice, 7kg, 800mm, ROS2. F/T is add-on ($2,000-3,000). Total $7-10k.

**AUBO i5** ($7,000) Ôø?5kg, 880mm, ROS2. F/T optional.

**Techman TM5-700** ($22k) Ôø?6kg/700mm, BUILT-IN vision (worth $5k alone), TMflow beginner-friendly.

**My recommendation**: For ROS2 + ecosystem priority, go **JAKA Zu 7** with add-on F/T ($9k). If you need mature ecosystem for production, save up for **UR5e** ($35k). If you want learning platform, **Realman RM75** is unbeatable value.

For 5-year ROI, factor in: Initial cost, Integration time, Maintenance ($500-2000/year), Programming cost, Downtime cost.`, voteCount: 22, isAccepted: true },
  { questionIdx: 1, body: `I'd add another option: **DOBOT MG400** ($1,500) for benchtop assembly. 750g payload, 440mm reach, ROS2 supported. Way under your 5kg spec but for small parts it's perfect.

Also consider **Hanwha Cobot** (HC series) Ôø?Korean, similar to TM5, $15-20k range, ROS2 support.

For your spec, **Techman TM5-700** is the sweet spot. Built-in vision alone saves $5-10k in integration.`, voteCount: 8, isAccepted: false },
  { questionIdx: 1, body: `Be careful about "native ROS2 support". Some Chinese cobots say "ROS2 compatible" but it's via a community wrapper, not official. Check:
- Is there an official GitHub repo from the manufacturer?
- How active is the repo?
- Are ROS2 binaries available via apt?

JAKA has the best ROS2 story in the Chinese cobot space. Realman is also good. AUBO's ROS2 is OK.`, voteCount: 5, isAccepted: false },
  { questionIdx: 3, body: `Your domain randomization looks good but you're missing critical things. Common sim2real gaps:

1. **Motor dynamics** Ôø?Real motors have back-EMF, current limits, thermal effects. Add a motor model:
   - Latency: 5-50ms (uniform)
   - Torque slew rate: max delta per timestep
   - Current limit: max achievable torque

2. **Joint friction** Ôø?Stiction + Coulomb + viscous.
3. **IMU bias and drift** Ôø?IMUs have time-varying bias.
4. **Foot contact dynamics** Ôø?Real feet deform.
5. **System ID first** Ôø?Get sim parameters from real-world experiments.

**My suggestion**: Use Isaac Lab's built-in domain randomization with the \`add_perturbation\` actuator model. Add a small amount of real-world data (50-100 trajectories) to fine-tune via behavior cloning.`, voteCount: 35, isAccepted: true },
  { questionIdx: 3, body: `Alternative: try **adversarial domain randomization**. Train a "worst-case" adversary that picks the hardest sim parameters. This is more sample-efficient than uniform random.

Also, **mass distribution matters more than total mass**. Make sure your URDF mass distribution matches the real robot precisely.`, voteCount: 12, isAccepted: false },
  { questionIdx: 4, body: `Use both. The standard approach in 2026:

1. Author in **URDF** (industry standard, ROS native)
2. Convert URDF Ôø?MJCF for MuJoCo using \`urdf2mjcf\` or Isaac Lab's importer
3. Author MuJoCo-specific details (tendon routing, equality constraints) directly in MJCF
4. For RL training, use the MJCF version in Isaac Lab
5. For ROS deployment, use the URDF

**Caveats**:
- Inertial parameters are slightly different
- Contact properties need to be re-tuned in MJCF
- Tendons can't be represented in URDF

For your humanoid RL training:
- Author in URDF
- Train in Isaac Lab
- Deploy via ROS2 ros2_control

Don't get stuck on the format choice Ôø?the math is the same.`, voteCount: 28, isAccepted: true },
  { questionIdx: 7, body: `For university research on multi-agent coordination, **4-5 Unitree Go2** is the right call.

Spot strengths: Mature SDK, 14kg payload, reliable, 2-hour battery with hot-swap, trustworthy.
Spot weaknesses: Limited customization (closed controller), $150k is a lot, repairs require BD, cannot modify locomotion.

Unitree Go2 strengths: $2,800 each, full SDK access, open for custom algorithms, 4kg payload, 4-hour battery, active community.

**For multi-agent research**, Go2 wins. You need multiple robots. A single $150k Spot is fundamentally limiting for swarm research.

Compromise: **1 Spot for high-stakes demos + 4-6 Go2s for actual research**. Best of both worlds.`, voteCount: 31, isAccepted: true },
  { questionIdx: 7, body: `Strongly agree with getting multiple Go2s. For outdoor research specifically, Go2's IP rating is IP54, Spot is IP54 too. Both can't handle heavy rain.

If you do go with Go2, get the **Go2 Pro with LiDAR** ($4,800). The 3D LiDAR makes SLAM dramatically easier than the 2D version.

Also consider **ANYbotics ANYmal C** for outdoor. It's IP67, can swim, climb stairs, etc. $200k+ but Swiss engineering.`, voteCount: 12, isAccepted: false },
  { questionIdx: 13, body: `For embodied AI research, **Unitree G1 EDU** is the pragmatic choice:

Fourier GR-1 strengths: 44 DOF with excellent force control, healthcare/rehab origin Ôø?mature compliance, comprehensive SDK.
Unitree G1 EDU strengths: $40k vs $50k, 10x larger developer community, 100+ research papers in 2025, Hugging Face LeRobot integration, force sensors on every joint, multiple simulatable models.

For research on whole-body manipulation: Fourier GR-1 has better arms and hands, but the SDK is less mature.

For research on multi-modal LLMs + robots: Unitree wins by a wide margin. The community has built VLA integrations.

**My pick: Unitree G1 EDU**. Save the $10k, invest in compute for training.`, voteCount: 22, isAccepted: true },
];

const projectSeeds = [
  { name: 'Microban Ôø?Open-Source 3D-Printable Humanoid', slug: 'microban', tagline: '30cm tall humanoid. $550 BOM. 100% 3D-printable. 19 Dynamixel servos.', description: `Microban is a ~30cm tall open-source humanoid robot created by Marc Duclusaud as a member of the Rhoban team at LaBRI, University of Bordeaux.

**Core Philosophy**: Accessibility. Total cost $550-600, all components 3D-printable, detailed assembly instructions.

**Features**:
- 100% Open-Design: Mechanics, 3D models, documentation all free
- DIY & Maker Friendly: Guided assembly, fully 3D-printable, cheap components
- Compact: 30cm tall, USB-C rechargeable
- 19 DOF: Wide range of motion
- Self-collision-aware design with integrated stops
- Clean cable routing for servo motors

**Components**: ~30 3D-printed parts (PLA), 19x Dynamixel XL330-M288-T servos, Raspberry Pi Zero 2W, Pollen RPI Robot Hat, 2x 18650 Li-ion batteries, USB-C charger, BMS, ~200 plastic screws, Steel & POM shims.

**Use Cases**: Learning robotics fundamentals, programming education, experimentation with motion control, walking gait research.`, githubUrl: 'https://github.com/Rhoban/microban', websiteUrl: 'https://microban.github.io', license: 'MIT', category: 'humanoid', stars: 2400, forks: 480, watchers: 95, downloadCount: 12000, tags: ['humanoid', 'open-source', '3d-printable', 'education', 'dynamixel'] },
  { name: 'ROBOTO_ORIGIN Ôø?DIY Humanoid from Shanghai', slug: 'roboto-origin', tagline: 'Open-source humanoid by RoboParty. ROS2 + Isaac Lab. Taobao-procurable.', description: `ROBOTO_ORIGIN is a fully open-source DIY humanoid robot by RoboParty (Shanghai RoboParty Technology Co., Ltd.), founded in February 2025.

Started developing humanoids in April 2025 and completed the prototype in just four months. The entire R&D process Ôø?structure, electronics, training, deployment Ôø?is open-sourced.

**Modules**:
- rpo_hardware Ôø?mechanical structure, CAD, PCB, BOM
- roboparty_deploy Ôø?ROS2 deployment framework
- roboparty_train Ôø?RL algorithms, Isaac Lab training, Sim2Sim
- rpo_description Ôø?URDF/MJCF models
- roboparty_firmware Ôø?embedded software, USB2CAN
- rpo_appearance Ôø?exterior shell (static display)
- roboparty_navigation Ôø?nav and localization
- roboparty_xr_teleop Ôø?XR teleoperation

Built with: Taobao-procurable parts, Jialichuang prototyping, ROS2 deployment, Isaac Lab training, MuJoCo Sim2Sim transfer.

Community: QQ Group 546376843.`, githubUrl: 'https://github.com/Roboparty/roboto_origin', websiteUrl: null, license: 'Apache-2.0', category: 'humanoid', stars: 1850, forks: 320, watchers: 88, downloadCount: 7800, tags: ['humanoid', 'ros2', 'isaac-lab', 'china', 'open-source'] },
  { name: 'LEAP Hand v2 Ôø?Low-Cost Dexterous Hand', slug: 'leap-hand-v2', tagline: '8-DOF dexterous hand. $200 BOM. <2h assembly. RL-ready.', description: `LEAP Hand v2 is a low-cost, easy-to-assemble, high-performance open-source dexterous hand by Kenneth Shaw and Deepak Pathak (CMU).

**Key Features**:
- $200 total BOM
- 8 degrees of freedom
- <2 hours assembly
- High dexterity
- Vision Pro / MANO teleop mapping
- URDF provided
- Multiple simulation examples

**Use Cases**: Robot learning research, imitation learning, sim2real, teleoperation.

**Software Tools**: Human video retargeting, Vision Pro / MANO mapping, Manus Glove teleoperation, ROS2 integration, imitation learning pipeline.`, githubUrl: 'https://github.com/leap-hand/LEAP_Hand', websiteUrl: 'https://v2.leaphand.com', license: 'MIT', category: 'gripper', stars: 1200, forks: 280, watchers: 65, downloadCount: 5400, tags: ['dexterous', 'gripper', 'rl', 'manipulation', 'teleop'] },
  { name: 'Otto DIY Ôø?Build Your Own Robot in 2 Hours', slug: 'otto-diy', tagline: '11cm biped robot. $50 BOM. Arduino Nano. Beginner-friendly.', description: `Otto DIY is an open-source interactive robot that anyone can build in as little as 2 hours.

**Features**:
- Walks, dances, makes sounds, avoids obstacles
- Completely open source
- Arduino compatible
- 3D printable
- No soldering required (kits available)
- 11cm x 7cm x 12cm assembled

**Components**: Arduino Nano, 4x SG90 micro servos, Buzzer, HC-SR04 ultrasonic sensor, Optional Bluetooth.

**Programming**: Arduino IDE, mBlock (Scratch-based), Arduino Blocks, Kittenblock.

**Social Mission**: Create an inclusive environment for all kids. STEAM education. Maker Faire community.`, githubUrl: 'https://github.com/OttoDIY/Otto', websiteUrl: 'https://www.ottodiy.com', license: 'CC-BY-SA-4.0', category: 'humanoid', stars: 980, forks: 720, watchers: 45, downloadCount: 28000, tags: ['beginner', 'education', 'biped', 'arduino', 'stem'] },
  { name: 'robolaunch Ôø?Cloud Robotics Platform', slug: 'robolaunch', tagline: 'ROS/ROS2 robot fleet management in the cloud. Kubernetes-native.', description: `robolaunch is an open-source cloud robotics platform that helps you develop, deploy, and manage ROS/2 robots easily.

**Core Features**:
- Eliminates local dev environment setup
- Cost-efficient: No local hardware needed for development
- Sim-to-Real: Deploy sim-developed apps to real robots
- Visualization: Monitor/manage robots in real time
- Flexibility: Use entire platform or pick components

**Architecture**: Kubernetes-based, Multi-cluster orchestration, Built-in VPN, Hardware acceleration, Robot-as-a-Service, On-the-fly development, Easy over-the-air updates, Robot Templates, Extended Kubernetes API.`, githubUrl: 'https://github.com/robolaunch/robolaunch', websiteUrl: 'https://robolaunch.io', license: 'Apache-2.0', category: 'software', stars: 420, forks: 95, watchers: 32, downloadCount: 2100, tags: ['cloud', 'ros2', 'kubernetes', 'fleet', 'devops'] },
  { name: 'Transitive Ôø?Full-Stack Robotics Framework', slug: 'transitive', tagline: 'Web Components + ROS + cloud sync. Open-source full-stack framework.', description: `Transitive is a full-stack framework for robotics. ROS-native but works without.

**Key Features**:
- Live data sync between robot, cloud, and UI (MQTTSync)
- Transparent data sharing without APIs
- Reactive UI that updates when robot state changes
- Full-stack package management ("capabilities")
- OTA updates with cross-device version dependencies
- Sandboxing of capabilities on robot and cloud
- Web Components for UI (embeddable in React, Angular, etc.)
- Auth for robots, web users, and 3rd-party apps

Transitive solves the "ROS is great but how do I build a UI for it" problem with a clean Web Components architecture.`, githubUrl: 'https://github.com/transitiverobotics/transitive', websiteUrl: 'https://transitiverobotics.com', license: 'Apache-2.0', category: 'software', stars: 580, forks: 110, watchers: 38, downloadCount: 3200, tags: ['web-components', 'ros', 'cloud', 'ui', 'framework'] },
  { name: 'OpenAMR Ôø?Open-Source Mobile Robot for SMEs', slug: 'openamr', tagline: 'DIY autonomous mobile robot. $5k BOM. Linorobot + OpenRMF integration.', description: `OpenAMR is an open-source DIY project to build a cost-effective autonomous mobile robot for SME intralogistics.

**Specifications**:
- 60kg weight
- 600x800mm footprint
- 150kg load capacity
- 1.5-2.0 m/s speed (unloaded)
- 24/48V battery, 8-hour life
- Wi-Fi 2.4/5 GHz
- LIDAR + SLAM
- Differential drive
- ¬±20mm positioning accuracy

**Software**: Linorobot, OpenRMF, ROS-based.

**Hardware**: Raspberry Pi 5, LIDAR, BLDC motors + drivers, Wireless charging, Safety sensors, Camera.`, githubUrl: 'https://github.com/openAMRobot/OpenAMR', websiteUrl: null, license: 'MIT', category: 'mobile', stars: 310, forks: 78, watchers: 22, downloadCount: 1500, tags: ['amr', 'agv', 'sme', 'linorobot', 'openrmf'] },
  { name: 'URFMP Ôø?Universal Robot Fleet Management Platform', slug: 'urfmp', tagline: 'Stripe of robotics. Multi-vendor fleet management. MIT license.', description: `URFMP is a developer-first platform for monitoring and managing robot fleets across any vendor, any industry.

**Stack**: TypeScript monorepo, React + Vite dashboard, Express API gateway (JWT auth), PostgreSQL + TimescaleDB telemetry, Redis + RabbitMQ, Python ML service, Vendor adapters (UR, ABB, FANUC), TypeScript + Python SDKs.

**Features**:
- Real-time robot monitoring
- Job creation and tracking
- Error monitoring and analytics
- Battery / status tracking
- Interactive map view
- Subscription tiers (Basic/Pro/Enterprise)
- Organization-based access control
- WebSocket real-time updates

The pitch: "Stripe of Robotics" Ôø?like Stripe unified payments, URFMP unifies robot fleet management.`, githubUrl: 'https://github.com/djmorgan26/urfmp', websiteUrl: null, license: 'MIT', category: 'software', stars: 220, forks: 42, watchers: 18, downloadCount: 980, tags: ['fleet', 'management', 'multi-vendor', 'ur', 'abb', 'fanuc'] },
  { name: 'Aero Hand Open Ôø?Tendon-Driven Dexterous Hand', slug: 'aero-hand-open', tagline: '7 motors, 16 joints. Tendon-driven. 3D-printable. $300 BOM.', description: `Aero Hand Open by TetherIA is a tendon-driven open-source dexterous hand.

**Key Features**:
- Tendon-driven architecture
- 7 motors driving 16 joints
- 3 active DOF on thumb
- Total weight < 400g
- 3D-printable
- ~$300 BOM
- 1M+ cycle reliability test
- MuJoCo actuation-level sim2real demo

**Capabilities**: Pick up phone, grasp M5 screws, pull drill trigger, open can, manipulation tasks, RL research, imitation learning, embodied AI.`, githubUrl: 'https://github.com/TetherIA/aero-hand-open', websiteUrl: 'https://tetheria.github.io/aero-hand-open', license: 'MIT', category: 'gripper', stars: 480, forks: 85, watchers: 28, downloadCount: 1900, tags: ['dexterous', 'gripper', 'tendon', 'manipulation', 'rl'] },
  { name: 'RUKA Hand Ôø?NYU Open-Source 15-DOF Hand', slug: 'ruka-hand', tagline: '5 fingers, 15 DOF, 11 motors. Tendon-driven. ~$1,300 BOM.', description: `RUKA Hand is a 15-DOF open-source tendon-driven robotic hand from NYU.

**Specs**:
- 5 fingers, 15 DOF
- 11 motors total
- 3D-printed (PLA)
- Tendon-driven with 3D-printed TPU pads
- Spring-loaded passive extension
- Dynamixel XM430 (thumb) + XL330 (other fingers)
- Total cost: ~$1,300

**Performance**:
- 29/33 Grasp Taxonomy grasps
- 2.74N fingertip pinch force
- 6kg max grasp load
- 16.15N proximal MCP load
- 33.02N distal PIP/DIP load

**Software**: Data-driven hand pose control, teleoperation + imitation learning, simple control (no tactile, no tensioner), ROS2 compatible.`, githubUrl: 'https://github.com/nyu-robotics-hand/ruka-hand', websiteUrl: 'https://ruka-hand.github.io', license: 'MIT', category: 'gripper', stars: 720, forks: 145, watchers: 35, downloadCount: 3200, tags: ['dexterous', 'gripper', 'tendon', 'nyu', 'manipulation'] },
  { name: 'ORCA Hand Ôø?ETH Zurich 17-DOF Hand', slug: 'orca-hand', tagline: 'Pop-out joints. Auto-calibration. Auto-tension. 8h assembly. Research-grade.', description: `ORCA Hand (Open-source, Reliable, Cost-effective, Anthropomorphic) is a 17-DOF tendon-driven hand from ETH Zurich.

**Innovations**:
- Pop-out joints: Self-recovering under overload (no damage on impact)
- Auto-tension system: Maintains tendon tension automatically
- Auto-calibration: Zero-setup required
- Tendon routing: Optimized for low friction
- Tactile sensors: Integrated on fingertips

**Specs**:
- 17 DOF
- Tendon-driven
- 8-hour assembly
- Material cost < 2000 CHF
- 10,000+ cycles without failure

**Software**: Teleoperation ready, imitation learning, zero-shot sim-to-real RL, ROS2 integration.

**Performance**:
- Teleop: 6+ hours continuous
- Imitation learning: 50+ tasks
- Sim2real: zero-shot
- Force control: stable under load

The most reliable open-source dexterous hand.`, githubUrl: 'https://github.com/orcahand/orca-hand', websiteUrl: 'https://orcahand.com', license: 'MIT', category: 'gripper', stars: 950, forks: 180, watchers: 48, downloadCount: 4100, tags: ['dexterous', 'gripper', 'tendon', 'eth', 'research-grade'] },
  { name: 'Robot Market Ôø?Open Source E-Commerce Reference', slug: 'robot-market', tagline: 'Reference e-commerce for robots. React + Express + Redux Toolkit.', description: `Open-source reference implementation of a robot marketplace e-commerce site.

**Stack**: React + Redux Toolkit, RTK Query, React Router, Tailwind CSS, React Toastify, Express backend.

**Features**: Product grid, add to cart, cart on right side, filter by material, 5 unique robot types max, total amount + total price, Thai Baht formatting, DD-MM-YYYY date format.

**Use Cases**: Reference for new marketplaces, learning React + Redux, e-commerce template, stock management.`, githubUrl: 'https://github.com/nagac121/robot-market', websiteUrl: 'https://robo-market1.web.app', license: 'MIT', category: 'software', stars: 18, forks: 12, watchers: 3, downloadCount: 240, tags: ['reference', 'ecommerce', 'react', 'redux', 'marketplace'] },
];

const discussionSeeds = [
  { title: 'What humanoid platform would you buy today if you had $50k?', body: `Poll: between Unitree G1 EDU ($40k), Fourier GR-1 ($50k), AgiBot A2 ($60k but negotiable), and Booster T1 ($5k but smaller). For a research lab on embodied AI.`, category: 'general', voteCount: 67, replyCount: 23 },
  { title: 'Showcase: My DIY Otto + face-tracking', body: `Built an Otto DIY and added a camera + simple face tracking. The little dude follows me around the room. Code + STL in comments.`, category: 'showcase', voteCount: 142, replyCount: 18 },
  { title: 'Help: Gazebo Sim crashes on Apple Silicon', body: `Gazebo Sim (formerly Ignition Garden) crashes immediately on M3 Pro. Anyone got it working? Tried both brew and docker.`, category: 'help', voteCount: 12, replyCount: 8 },
  { title: 'News: Universal Robots launches UR30 in China', body: `UR just announced UR30 availability in China at a discounted price. First time UR has offered regional pricing. This will pressure JAKA and AUBO.`, category: 'news', voteCount: 34, replyCount: 12 },
  { title: 'Hiring: Senior Robotics Engineer (Boston)', body: `Series B embodied AI startup in Boston hiring senior robotics engineers. Experience with ROS2, real robots, and ideally VLAs. $180-280k + equity.`, category: 'jobs', voteCount: 8, replyCount: 4 },
  { title: 'Best 3D printer for robotics parts in 2026?', body: `Looking for a printer that can do TPU + PLA + PETG for robotics parts. Currently considering Bambu X1C, Prusa MK4, and Voron 2.4.`, category: 'general', voteCount: 45, replyCount: 31 },
  { title: 'Showcase: 6-DOF arm built from $200 of Feetech servos', body: `Full BOM, wiring diagram, ROS2 driver. Total cost: $200, accuracy ¬±2mm. Not bad for a hobby arm! GitHub link in comments.`, category: 'showcase', voteCount: 89, replyCount: 14 },
  { title: 'ROS 2 Kilted Kaiju release notes Ôø?discussion', body: `Kilted just dropped. What's new? Any breaking changes from Jazzy? My main concern is the ros2_control API.`, category: 'general', voteCount: 28, replyCount: 19 },
  { title: 'Hiring: Perception Engineer (Shenzhen)', body: `Humanoid robotics company in Shenzhen hiring perception engineers. 3D vision, multi-camera fusion, real-time SLAM. $80-150k + relocation.`, category: 'jobs', voteCount: 15, replyCount: 6 },
  { title: 'Help: MoveIt2 with custom gripper Ôø?planning group issue', body: `MoveIt2 Setup Assistant generates a planning group but the gripper action interface doesn't work. URDF has 6 DOF + 1 DOF gripper.`, category: 'help', voteCount: 9, replyCount: 5 },
];

const tagSeeds = [
  { name: 'ros2', description: 'ROS 2 Ôø?Robot Operating System 2' },
  { name: 'humanoid', description: 'Humanoid robots' },
  { name: 'cobot', description: 'Collaborative robots' },
  { name: 'industrial', description: 'Industrial automation' },
  { name: 'quadruped', description: 'Four-legged robots' },
  { name: 'sim2real', description: 'Sim-to-real transfer' },
  { name: 'rl', description: 'Reinforcement learning' },
  { name: 'manipulation', description: 'Robot manipulation' },
  { name: 'slam', description: 'SLAM algorithms' },
  { name: 'navigation', description: 'Autonomous navigation' },
  { name: 'isaac-lab', description: 'NVIDIA Isaac Lab' },
  { name: 'mujoco', description: 'MuJoCo physics' },
  { name: 'gazebo', description: 'Gazebo Sim' },
  { name: 'urdf', description: 'URDF robot description' },
  { name: 'moveit', description: 'MoveIt motion planning' },
  { name: 'force-control', description: 'Force/torque control' },
  { name: 'tactile', description: 'Tactile sensing' },
  { name: 'dexterous', description: 'Dexterous manipulation' },
  { name: 'gripper', description: 'Grippers and end-effectors' },
  { name: 'kuka', description: 'KUKA robots' },
  { name: 'abb', description: 'ABB robots' },
  { name: 'fanuc', description: 'FANUC robots' },
  { name: 'yaskawa', description: 'Yaskawa/Motoman' },
  { name: 'universal-robots', description: 'Universal Robots' },
  { name: 'unitree', description: 'Unitree Robotics' },
  { name: 'fourier', description: 'Fourier Intelligence' },
  { name: 'agibot', description: 'AgiBot / Êô∫ÂÖÉ' },
  { name: 'boston', description: 'Boston Dynamics' },
  { name: 'pudu', description: 'Pudu Robotics' },
  { name: 'dji', description: 'DJI drones' },
  { name: 'mobile', description: 'Mobile robots / AMR' },
  { name: 'fleet', description: 'Fleet management' },
  { name: 'cloud', description: 'Cloud robotics' },
  { name: 'edge', description: 'Edge computing' },
  { name: 'kubernetes', description: 'Kubernetes' },
  { name: 'open-source', description: 'Open-source projects' },
  { name: 'education', description: 'Educational robotics' },
  { name: 'research', description: 'Research platforms' },
  { name: 'welding', description: 'Welding applications' },
  { name: 'assembly', description: 'Assembly applications' },
  { name: 'palletizing', description: 'Palletizing' },
  { name: 'inspection', description: 'Inspection' },
  { name: '3d-printable', description: '3D-printable robots' },
  { name: 'biped', description: 'Bipedal robots' },
  { name: 'china', description: 'Chinese robotics' },
  { name: 'japan', description: 'Japanese robotics' },
  { name: 'tendon', description: 'Tendon-driven' },
  { name: 'qdd', description: 'Quasi-Direct-Drive' },
];

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();
}

async function main() {
  console.log('üå± Seeding RoboHub database...\n');

  // Wipe
  console.log('üóëÔø? Clearing existing data...');
  const tables = ['discussion_replies', 'discussions', 'votes', 'favorites', 'rfqs', 'answers', 'questions', 'wiki_revisions', 'wiki_pages', 'projects', 'products', 'tags', 'categories', 'brands', 'accounts', 'sessions', 'verificationToken', 'users'];
  for (const t of tables) {
    try { run(`DELETE FROM ${t}`); } catch {}
  }

  // Users
  console.log('üë• Seeding users...');
  const userIds: Record<string, string> = {};
  for (const u of userSeeds) {
    const id = nanoid();
    userIds[u.email] = id;
    run(
      `INSERT INTO users (id, name, email, role, reputation, bio, email_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, u.name, u.email, u.role, u.reputation, u.bio, now, now]
    );
  }
  const userIdList = Object.values(userIds);

  // Categories
  console.log('üìÇ Seeding categories...');
  const categoryIds: Record<string, string> = {};
  for (const c of categorySeeds) {
    const id = nanoid();
    categoryIds[c.slug] = id;
    run(
      `INSERT INTO categories (id, slug, name, icon, description, product_count) VALUES (?, ?, ?, ?, ?, 0)`,
      [id, c.slug, c.name, c.icon, '']
    );
  }

  // Brands
  console.log('üè∑Ôø? Seeding brands...');
  const brandIds: Record<string, string> = {};
  for (const b of brandSeeds) {
    const id = nanoid();
    brandIds[b.name] = id;
    const slug = slugify(b.name);
    run(
      `INSERT INTO brands (id, name, slug, country, website, description, founded, product_count) VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
      [id, b.name, slug, b.country, b.website, b.description, b.founded]
    );
  }

  // Tags
  console.log('üîñ Seeding tags...');
  const tagIds: Record<string, string> = {};
  for (const t of tagSeeds) {
    const id = nanoid();
    tagIds[t.name] = id;
    run(
      `INSERT INTO tags (id, name, slug, description, question_count) VALUES (?, ?, ?, ?, 0)`,
      [id, t.name, slugify(t.name), t.description]
    );
  }

  // Products
  console.log('ü§ñ Seeding products...');
  for (const p of productSeeds) {
    const id = nanoid();
    const sellerId = userIdList[Math.floor(Math.random() * 4) + 1];
    const createdAt = now - Math.floor(Math.random() * 60 * 24 * 3600 * 1000);
    run(
      `INSERT INTO products (id, seller_id, brand_id, category_id, name, slug, model, tagline, description, specs_json, price, currency, condition, year, location, images, status, view_count, rfq_count, rating, review_count, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, sellerId, brandIds[p.brand] || null, categoryIds[p.category] || null,
        p.name, slugify(p.name), p.model, p.tagline, p.description,
        JSON.stringify(p.specs), p.price, p.currency, p.condition, p.year, p.location,
        '[]', 'active',
        Math.floor(Math.random() * 5000) + 100,
        Math.floor(Math.random() * 30),
        Math.floor(380 + Math.random() * 120),
        Math.floor(Math.random() * 50) + 1,
        JSON.stringify(p.tags), createdAt, now
      ]
    );
  }

  // Update counts
  for (const b of brandSeeds) {
    const count = productSeeds.filter((p) => p.brand === b.name).length;
    run(`UPDATE brands SET product_count = ? WHERE id = ?`, [count, brandIds[b.name]]);
  }
  for (const c of categorySeeds) {
    const count = productSeeds.filter((p) => p.category === c.slug).length;
    run(`UPDATE categories SET product_count = ? WHERE id = ?`, [count, categoryIds[c.slug]]);
  }

  // Questions
  console.log('üí¨ Seeding questions...');
  const questionIds: string[] = [];
  for (const q of questionSeeds) {
    const id = nanoid();
    questionIds.push(id);
    const authorId = userIdList[Math.floor(Math.random() * userIdList.length)];
    const createdAt = now - Math.floor(Math.random() * 30 * 24 * 3600 * 1000);
    run(
      `INSERT INTO questions (id, author_id, title, body, tags, view_count, vote_count, answer_count, accepted_answer_id, bounty, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, ?, ?)`,
      [id, authorId, q.title, q.body, JSON.stringify(q.tags), q.viewCount, q.voteCount, q.answerCount, createdAt, now]
    );
  }

  // Answers
  console.log('üí° Seeding answers...');
  for (const a of answerSeeds) {
    const id = nanoid();
    const authorId = userIdList[Math.floor(Math.random() * userIdList.length)];
    const qId = questionIds[a.questionIdx];
    run(
      `INSERT INTO answers (id, question_id, author_id, body, vote_count, is_accepted, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, qId, authorId, a.body, a.voteCount, a.isAccepted ? 1 : 0, now, now]
    );
    if (a.isAccepted) {
      run(`UPDATE questions SET accepted_answer_id = ? WHERE id = ?`, [id, qId]);
    }
  }

  // Wiki
  console.log('üìö Seeding wiki pages...');
  for (const w of wikiSeeds) {
    const id = nanoid();
    run(
      `INSERT INTO wiki_pages (id, slug, title, excerpt, body, category, related_ids, wiki_refs, view_count, revision_count, contributor_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, '[]', '[]', ?, 1, 1, ?, ?)`,
      [id, w.slug, w.title, w.excerpt, w.body, w.category, Math.floor(Math.random() * 3000) + 100, now - Math.floor(Math.random() * 60 * 24 * 3600 * 1000), now]
    );
  }

  // Projects
  console.log('üíª Seeding projects...');
  for (const p of projectSeeds) {
    const id = nanoid();
    const ownerId = userIdList[Math.floor(Math.random() * userIdList.length)];
    run(
      `INSERT INTO projects (id, owner_id, name, slug, tagline, description, github_url, website_url, license, category, tags, stars, forks, watchers, download_count, related_product_ids, related_wiki_ids, image, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', NULL, 'published', ?, ?)`,
      [id, ownerId, p.name, p.slug, p.tagline, p.description, p.githubUrl, p.websiteUrl, p.license, p.category, JSON.stringify(p.tags), p.stars, p.forks, p.watchers, p.downloadCount, now - Math.floor(Math.random() * 90 * 24 * 3600 * 1000), now]
    );
  }

  // Discussions
  console.log('üó£Ôø? Seeding discussions...');
  for (const d of discussionSeeds) {
    const id = nanoid();
    const authorId = userIdList[Math.floor(Math.random() * userIdList.length)];
    run(
      `INSERT INTO discussions (id, author_id, category, title, body, tags, view_count, reply_count, vote_count, last_reply_at, created_at) VALUES (?, ?, ?, ?, ?, '[]', ?, ?, ?, ?, ?)`,
      [id, authorId, d.category, d.title, d.body, Math.floor(Math.random() * 2000) + 100, d.replyCount, d.voteCount, now - Math.floor(Math.random() * 5 * 24 * 3600 * 1000), now - Math.floor(Math.random() * 14 * 24 * 3600 * 1000)]
    );
  }

  console.log('\nÔø?Seed complete!');
  console.log(`   Users: ${userSeeds.length}`);
  console.log(`   Categories: ${categorySeeds.length}`);
  console.log(`   Brands: ${brandSeeds.length}`);
  console.log(`   Tags: ${tagSeeds.length}`);
  console.log(`   Products: ${productSeeds.length}`);
  console.log(`   Questions: ${questionSeeds.length}`);
  console.log(`   Answers: ${answerSeeds.length}`);
  console.log(`   Wiki pages: ${wikiSeeds.length}`);
  console.log(`   Projects: ${projectSeeds.length}`);
  console.log(`   Discussions: ${discussionSeeds.length}\n`);
}

main().catch((err) => {
  console.error('Ôø?Seed failed:', err);
  process.exit(1);
});

