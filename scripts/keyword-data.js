// Shared keyword data for the NICHOLS generators. Single source of truth for
// the Notepad++ autoCompletion XMLs (scripts/generate-npp-autocompletion.js)
// and the TextPad .syn files (scripts/generate-textpad.js).
// Edit here, then run: npm run generate
'use strict';

const MCNP = [
  'area', 'arb', 'bbrem', 'box', 'burn', 'but', 'ctme', 'cut', 'cx', 'cy', 'cz',
  'dbcn', 'de', 'df', 'ds', 'dxc', 'dxt', 'ell', 'em', 'erg', 'fc', 'fill', 'files',
  'fm', 'fmesh', 'fs', 'ft', 'fu', 'gq', 'hex', 'idum', 'imp', 'kcode', 'ksrc',
  'kx', 'ky', 'kz', 'lat', 'like', 'lost', 'lwtr', 'mesh', 'mode', 'mphys', 'mt',
  'mx', 'nps', 'pd', 'phys', 'prdmp', 'print', 'px', 'py', 'pz', 'rand', 'rcc',
  'rdum', 'rec', 'rhp', 'rpp', 'sb', 'sd', 'sdef', 'sf', 'si', 'so', 'sp', 'sph',
  'sq', 'ssr', 'ssw', 'sx', 'sy', 'sz', 'talnp', 'tf', 'thtme', 'tm', 'tmp',
  'totnu', 'tr', 'trc', 'trcl', 'tx', 'ty', 'tz', 'vol', 'wed', 'wwn', 'wwp',
  'pos', 'cel', 'axs', 'ext', 'rad', 'vec', 'dir', 'par', 'wgt', 'eff', 'ccc',
  'ara', 'tme', 'x', 'y', 'z', 'geom', 'origin', 'imesh', 'iints', 'jmesh',
  'jints', 'kmesh', 'kints', 'emesh', 'eints', 'factor', 'out', 'tally',
];

const SERPENT = [
  'acelib', 'bc', 'branch', 'burn', 'bustep', 'butot', 'casematrix', 'cell',
  'coef', 'cube', 'cuboid', 'cyl', 'cylx', 'cyly', 'cylz', 'daystep', 'declib',
  'dep', 'det', 'dtrans', 'egrid', 'ene', 'fix', 'ftrans', 'fum', 'gcu',
  'hexxc', 'hexxprism', 'hexyc', 'hexyprism', 'include', 'inf', 'lat', 'mat',
  'mesh', 'moder', 'nest', 'nfylib', 'nuc', 'opti', 'particle', 'pin', 'plane',
  'plot', 'pop', 'power', 'powdens', 'px', 'py', 'pz', 'rect', 'rgb', 'sample',
  'seed', 'set', 'solid', 'sph', 'sqc', 'src', 'strans', 'surf', 'sym', 'therm',
  'torx', 'tory', 'torz', 'trans', 'umsh', 'ures', 'utrans', 'vol', 'wwgen',
  'wwin', 'mass', 'burnup', 'keff', 'flux', 'sf', 'fmtx', 'impl', 'fpcut',
  'stabcut', 'ttacut', 'xscalc', 'mcvol', 'gamma', 'printm', 'inventory',
];

const SCONE = [
  'aceLibrary', 'aceNeutronDatabase', 'active', 'activeTally', 'border',
  'boundary', 'box', 'cells', 'cellUniverse', 'collisionClerk',
  'collisionOperator', 'composition', 'dataType', 'eigenPhysicsPackage',
  'energyMap', 'extended', 'fill', 'fills', 'filltype', 'fissionSource',
  'fixedSourcePhysicsPackage', 'fluxResponse', 'geometry', 'geometryStd',
  'graph', 'halfwidth', 'handles', 'id', 'inactive', 'inactiveTally',
  'keffAnalogClerk', 'keffImplicitClerk', 'latUniverse', 'macroResponse',
  'map', 'material', 'materials', 'moder', 'multiMap', 'neutronCE',
  'neutronCEstd', 'neutronMGstd', 'nuclearData', 'origin', 'outside',
  'padMat', 'particle', 'pinUniverse', 'pitch', 'plane', 'pointSource', 'pop',
  'radii', 'response', 'rootUniverse', 'shape', 'shrunk', 'source', 'spaceMap',
  'sphere', 'surfaces', 'tally', 'temp', 'trackClerk', 'transportOperator',
  'transportOperatorDT', 'transportOperatorHT', 'transportOperatorST', 'type',
  'universe', 'universes', 'ures', 'XSdata', 'xCylinder', 'xPlane',
  'xSquareCylinder', 'yCylinder', 'yPlane', 'ySquareCylinder', 'zCylinder',
  'zPlane', 'zSquareCylinder', 'zTruncCylinder',
];

// OpenMC additions for Python. Dotted names complete because of
// additionalWordChar=".". func="yes" entries get parameter hints on "(".
const OPENMC = [
  { name: 'openmc.Material', descr: 'Material definition. Negative density not used: set_density units string.', params: ['material_id=None', 'name=""'] },
  { name: 'openmc.Materials', descr: 'Collection of materials; export_to_xml().', params: ['materials=[]'] },
  { name: 'openmc.Cell', descr: 'Cell filled with a material/universe over a region.', params: ['cell_id=None', 'name=""', 'fill=None', 'region=None'] },
  { name: 'openmc.Universe', descr: 'Universe containing cells.', params: ['universe_id=None', 'name=""', 'cells=[]'] },
  { name: 'openmc.Geometry', descr: 'Root geometry; pass root universe or list of cells.', params: ['root'] },
  { name: 'openmc.Settings', descr: 'Run settings: batches, inactive, particles, source.', params: [] },
  { name: 'openmc.Tally', descr: 'Tally with filters and scores.', params: ['tally_id=None', 'name=""'] },
  { name: 'openmc.Tallies', descr: 'Collection of tallies.', params: ['tallies=[]'] },
  { name: 'openmc.ZCylinder', descr: 'Infinite cylinder parallel to z-axis.', params: ['x0=0.0', 'y0=0.0', 'r=1.0', 'boundary_type="transmission"'] },
  { name: 'openmc.XCylinder', descr: 'Infinite cylinder parallel to x-axis.', params: ['y0=0.0', 'z0=0.0', 'r=1.0'] },
  { name: 'openmc.YCylinder', descr: 'Infinite cylinder parallel to y-axis.', params: ['x0=0.0', 'z0=0.0', 'r=1.0'] },
  { name: 'openmc.Sphere', descr: 'Sphere surface.', params: ['x0=0.0', 'y0=0.0', 'z0=0.0', 'r=1.0', 'boundary_type="transmission"'] },
  { name: 'openmc.XPlane', descr: 'Plane perpendicular to x-axis.', params: ['x0=0.0', 'boundary_type="transmission"'] },
  { name: 'openmc.YPlane', descr: 'Plane perpendicular to y-axis.', params: ['y0=0.0', 'boundary_type="transmission"'] },
  { name: 'openmc.ZPlane', descr: 'Plane perpendicular to z-axis.', params: ['z0=0.0', 'boundary_type="transmission"'] },
  { name: 'openmc.Plane', descr: 'Arbitrary plane ax+by+cz=d.', params: ['a=1.0', 'b=0.0', 'c=0.0', 'd=0.0'] },
  { name: 'openmc.RectLattice', descr: 'Rectangular lattice: set pitch, lower_left, universes.', params: ['lattice_id=None', 'name=""'] },
  { name: 'openmc.HexLattice', descr: 'Hexagonal lattice: set pitch, center, universes (rings).', params: ['lattice_id=None', 'name=""'] },
  { name: 'openmc.IndependentSource', descr: 'External source (replaces deprecated openmc.Source).', params: ['space=None', 'angle=None', 'energy=None', 'constraints=None'] },
  { name: 'openmc.StatePoint', descr: 'Open statepoint HDF5 (model.run() returns its Path).', params: ['filepath'] },
  { name: 'openmc.EnergyFilter', descr: 'Tally filter over energy bins (eV).', params: ['values'] },
  { name: 'openmc.CellFilter', descr: 'Tally filter over cells.', params: ['bins'] },
  { name: 'openmc.MaterialFilter', descr: 'Tally filter over materials.', params: ['bins'] },
  { name: 'openmc.MeshFilter', descr: 'Tally filter over a mesh.', params: ['mesh'] },
  { name: 'openmc.RegularMesh', descr: 'Structured mesh; set dimension, lower_left, upper_right.', params: ['mesh_id=None', 'name=""'] },
  { name: 'openmc.run', descr: 'Run OpenMC executable in cwd.', params: ['particles=None', 'threads=None', 'cwd="."'] },
  { name: 'openmc.model.Model', descr: 'Bundle geometry+materials+settings(+tallies); .run(threads=N) returns Path.', params: ['geometry=None', 'materials=None', 'settings=None', 'tallies=None'] },
  { name: 'openmc.model.RectangularPrism', descr: 'Class (replaces rectangular_prism factory); use -prism for inside.', params: ['width', 'height', 'axis="z"', 'boundary_type="transmission"'] },
  { name: 'openmc.model.HexagonalPrism', descr: 'Hexagonal prism composite surface.', params: ['edge_length=1.0', 'orientation="y"', 'boundary_type="transmission"'] },
  { name: 'openmc.stats.Box', descr: 'Uniform spatial distribution over a box.', params: ['lower_left', 'upper_right'] },
  { name: 'openmc.stats.Point', descr: 'Point spatial distribution.', params: ['xyz=(0.0, 0.0, 0.0)'] },
  { name: 'openmc.stats.Discrete', descr: 'Discrete distribution.', params: ['x', 'p'] },
  { name: 'openmc.stats.Watt', descr: 'Watt fission spectrum.', params: ['a=0.988e6', 'b=2.249e-6'] },
  { name: 'openmc.stats.Isotropic', descr: 'Isotropic angular distribution.', params: [] },
  { name: 'openmc.deplete.CoupledOperator', descr: 'Transport-coupled depletion operator.', params: ['model', 'chain_file=None'] },
  { name: 'openmc.deplete.PredictorIntegrator', descr: 'Predictor time integration.', params: ['operator', 'timesteps', 'power=None'] },
  'add_nuclide', 'add_element', 'add_s_alpha_beta', 'set_density',
  'export_to_xml', 'export_to_model_xml', 'temperature', 'boundary_type',
  'batches', 'inactive', 'particles', 'run_mode', 'lower_left', 'upper_right',
  'universes', 'keff', 'get_tally', 'mean', 'std_dev',
];

module.exports = { MCNP, SERPENT, SCONE, OPENMC };
