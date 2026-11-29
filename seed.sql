INSERT OR IGNORE INTO trips (id,slug,title,currency,budget_target,days_count,is_curated,category,participants) VALUES
('guide-tokyo','tokio-nocturno','Tokio Nocturno','€',850,4,1,'Ciudad','["Alex","Marta","Dani"]'),
('guide-lisboa','lisboa-miradores','Lisboa Miradores','€',380,3,1,'Cultura','["Lucía","Pablo"]'),
('guide-dolomitas','dolomitas-roadtrip','Dolomitas Roadtrip','€',720,5,1,'Naturaleza','["Nora","Diego","Clara"]');

INSERT OR IGNORE INTO stops (id,trip_id,day_number,sort_order,time_label,title,category,note,cost,paid_by,split_between,author_name,votes,affiliate_type) VALUES
('tk1','guide-tokyo',1,1,'09:00','Desayuno en Tsukiji','Comida','Sushi temprano y paseo por el mercado.',18,'Alex','["Alex","Marta","Dani"]','Alex',3,NULL),
('tk2','guide-tokyo',1,2,'13:30','Cruce de Shibuya','Barrio','Vistas desde Shibuya Sky al atardecer.',22,'Marta','["Alex","Marta","Dani"]','Marta',5,'tickets'),
('tk3','guide-tokyo',1,3,'20:00','Golden Gai de noche','Noche','Un laberinto de callejones y bares diminutos.',30,'Dani','["Alex","Marta","Dani"]','Dani',4,NULL),
('tk4','guide-tokyo',2,1,'10:00','Templo Sensō-ji','Cultura','Llegad pronto para evitar las multitudes.',0,NULL,'[]','Marta',2,NULL),
('tk5','guide-tokyo',2,2,'19:00','teamLab Planets','Experiencia','Reservad con antelación.',32,'Alex','["Alex","Marta","Dani"]','Alex',6,'tickets'),
('ls1','guide-lisboa',1,1,'10:00','Miradouro da Graça','Mirador','El mejor comienzo para orientarse.',0,NULL,'[]','Lucía',4,NULL),
('ls2','guide-lisboa',1,2,'13:00','Almuerzo en Alfama','Comida','Bacalao y una mesa en la terraza.',16,'Pablo','["Lucía","Pablo"]','Pablo',3,NULL),
('ls3','guide-lisboa',2,1,'18:30','Atardecer en Senhora do Monte','Mirador','Llevad algo para picar y quedaos hasta el anochecer.',8,'Lucía','["Lucía","Pablo"]','Lucía',5,NULL),
('ls4','guide-lisboa',3,1,'11:00','Tranvía 28','Barrio','Subid en Martim Moniz a primera hora.',4,'Pablo','["Lucía","Pablo"]','Pablo',2,'tickets'),
('do1','guide-dolomitas',1,1,'08:00','Lago di Braies','Naturaleza','Llegad temprano: el parking se llena.',15,'Nora','["Nora","Diego","Clara"]','Nora',5,NULL),
('do2','guide-dolomitas',2,1,'09:30','Tre Cime di Lavaredo','Ruta','Ruta circular de unas cuatro horas.',30,'Diego','["Nora","Diego","Clara"]','Diego',6,NULL),
('do3','guide-dolomitas',3,1,'07:00','Lago di Sorapis','Ruta','Agua turquesa y sendero con desnivel.',0,NULL,'[]','Clara',4,NULL),
('do4','guide-dolomitas',4,1,'17:00','Atardecer en Seceda','Mirador','Subida en teleférico desde Ortisei.',42,'Nora','["Nora","Diego","Clara"]','Nora',3,'tickets');

INSERT OR IGNORE INTO expenses (id,trip_id,title,amount,paid_by,split_between,is_settlement) VALUES
('te1','guide-tokyo','Tarjeta Suica y recargas',45,'Alex','["Alex","Marta","Dani"]',0),
('te2','guide-tokyo','Cena de ramen',54,'Dani','["Alex","Marta","Dani"]',0),
('le1','guide-lisboa','Uber desde el aeropuerto',18,'Pablo','["Lucía","Pablo"]',0),
('de1','guide-dolomitas','Gasolina',96,'Diego','["Nora","Diego","Clara"]',0);

INSERT OR IGNORE INTO checklist_items (id,trip_id,label,completed,author_name,is_essential,affiliate_url) VALUES
('tc1','guide-tokyo','Pasaporte y documentación',0,'Alex',1,NULL),
('tc2','guide-tokyo','Activar eSIM antes de volar',0,'Marta',1,NULL),
('tc3','guide-tokyo','Reservar teamLab Planets',0,'Dani',0,NULL),
('lc1','guide-lisboa','Documentación',0,'Lucía',1,NULL),
('lc2','guide-lisboa','Calzado cómodo para cuestas',0,'Pablo',1,NULL),
('dc1','guide-dolomitas','Seguro de viaje y montaña',0,'Nora',1,NULL),
('dc2','guide-dolomitas','Descargar mapas offline',0,'Diego',0,NULL),
('dc3','guide-dolomitas','Reservar alojamiento',0,'Clara',1,NULL);