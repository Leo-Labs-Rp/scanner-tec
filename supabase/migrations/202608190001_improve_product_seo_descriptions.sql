begin;

update public.products
set
  description = 'Kit de diagnóstico eletrônico para profissionais que atendem máquinas Caterpillar, com interface CAT4 e notebook. Consulte a cobertura e a configuração disponíveis.',
  detail = 'Solução voltada a oficinas, frotistas e técnicos que trabalham com máquinas Caterpillar nos segmentos de construção e operação pesada. O conjunto reúne interface CAT4 e notebook para apoiar a rotina de diagnóstico. Confirme com a ScannerTec a cobertura indicada para os modelos atendidos.',
  updated_at = now()
where id = 'caterpillar-diagnostic-kit-cat4-scanner-de-diagnostico-construcao-2026-notebook';

update public.products
set
  description = 'Kit de diagnóstico com interface DPA5 para oficinas que atendem máquinas Case e New Holland dos segmentos agrícola e de construção, acompanhado de notebook.',
  detail = 'Solução de apoio ao diagnóstico eletrônico para profissionais que trabalham com máquinas Case e New Holland nos segmentos agrícola e de construção. O conjunto inclui interface DPA5 e notebook. Consulte a ScannerTec para confirmar cobertura e configuração de acordo com a aplicação.',
  updated_at = now()
where id = 'cnh-est-case-e-newholland-industrial-dpa5-scanner-de-diagnostico-agricola-e-construcao-2026-notebook';

update public.products
set
  description = 'Kit de diagnóstico eletrônico com interface Cummins INLINE 6 e notebook, indicado para oficinas que atendem motores e sistemas da linha Cummins.',
  detail = 'Conjunto voltado a oficinas e profissionais que precisam apoiar rotinas de diagnóstico em motores e sistemas Cummins. A solução reúne interface INLINE 6 e notebook. A cobertura deve ser confirmada com a ScannerTec conforme o veículo, motor e aplicação atendidos.',
  updated_at = now()
where id = 'cummins-inline-6-scanner-de-diagnostico-2026-notebook';

update public.products
set
  description = 'Kit de diagnóstico eletrônico com interface Cummins INLINE 7 e notebook, voltado a oficinas que analisam motores e sistemas da linha Cummins.',
  detail = 'Conjunto desenvolvido para apoiar oficinas e técnicos em rotinas de diagnóstico da linha Cummins. A configuração reúne interface INLINE 7 e notebook. Consulte a ScannerTec para confirmar cobertura, versão e aplicação antes da aquisição.',
  updated_at = now()
where id = 'cummins-inline-7-scanner-de-diagnostico-2026-notebook';

update public.products
set
  description = 'Solução de diagnóstico DAF/PACCAR DAVIE 4 com notebook, indicada para oficinas que atendem veículos pesados Euro 6. Consulte cobertura e configuração.',
  detail = 'Ferramenta voltada a profissionais que realizam diagnóstico em veículos pesados DAF e PACCAR, incluindo aplicações Euro 6 conforme cobertura disponível. O conjunto acompanha notebook. Confirme com a ScannerTec a configuração adequada à frota ou aos modelos atendidos.',
  updated_at = now()
where id = 'ferramenta-de-diagnostico-daf-paccar-davie-4-2026-euro-6-notebook';

update public.products
set
  description = 'Kit de diagnóstico eletrônico Iveco ECI/UDT com notebook, desenvolvido para apoiar oficinas na análise de sistemas de veículos da linha Iveco.',
  detail = 'Solução destinada a oficinas e profissionais que atendem veículos Iveco e precisam apoiar a rotina de diagnóstico eletrônico. O conjunto reúne interface ECI/UDT e notebook. A ScannerTec pode orientar a confirmação de cobertura e configuração para cada aplicação.',
  updated_at = now()
where id = 'iveco-eci-udt-scanner-iveco-de-diag-2026-notebook';

update public.products
set
  description = 'Kit de diagnóstico Mercedes-Benz com interface Super MB Pro M6 e notebook ASUS, indicado para oficinas que atendem veículos da linha Daimler.',
  detail = 'Conjunto de diagnóstico voltado a oficinas e técnicos que trabalham com veículos Mercedes-Benz e aplicações da linha Daimler. A solução reúne interface Super MB Pro M6 e notebook ASUS. Consulte a ScannerTec para confirmar cobertura e configuração.',
  updated_at = now()
where id = 'kit-mercedes-super-mb-pro-m6-nootbook-asus-daimler';

update public.products
set
  description = 'Osciloscópio automotivo New Tecnoscópio 4CW80-SB para análise de sinais elétricos e apoio ao diagnóstico eletrônico em oficinas e centros automotivos.',
  detail = 'Equipamento indicado para profissionais que precisam observar sinais elétricos durante diagnósticos automotivos. O New Tecnoscópio 4CW80-SB apoia análises comparativas e a investigação de falhas eletrônicas. Confirme com a ScannerTec os acessórios e a aplicação desejada.',
  updated_at = now()
where id = 'osciloscopio-automotivo-new-tecnoscopio-4cw80-sb';

update public.products
set
  description = 'Kit de diagnóstico eletrônico Scania com interface VCI3 e notebook, indicado para oficinas que atendem caminhões e outros veículos da marca.',
  detail = 'Conjunto voltado a oficinas e técnicos que trabalham com veículos Scania e precisam apoiar a rotina de diagnóstico eletrônico. A solução inclui interface VCI3 e notebook. Consulte a ScannerTec para confirmar cobertura, configuração e aplicação.',
  updated_at = now()
where id = 'scania-vci3-notebook';

update public.products
set
  description = 'Kit de diagnóstico eletrônico para caminhões Volkswagen e MAN, acompanhado de notebook e voltado a oficinas especializadas em veículos pesados.',
  detail = 'Solução destinada a oficinas e profissionais que atendem caminhões Volkswagen e MAN. O conjunto com notebook apoia a rotina de diagnóstico eletrônico em veículos pesados. Confirme com a ScannerTec a cobertura e a configuração adequadas aos modelos atendidos.',
  updated_at = now()
where id = 'scanner-diagnostico-volks-truck-man-diagnostico-eletronico-para-veiculos-pesados-2026-notebook';

update public.products
set
  description = 'Kit de diagnóstico eletrônico Volvo com interface VOCOM e notebook, indicado para oficinas que atendem caminhões e outros veículos da marca.',
  detail = 'Conjunto voltado a oficinas e profissionais que atendem veículos Volvo e precisam apoiar a rotina de diagnóstico eletrônico. A solução reúne interface VOCOM e notebook. Consulte a ScannerTec para confirmar cobertura, configuração e aplicação.',
  updated_at = now()
where id = 'scanner-volvo-vocom-notebook';

commit;
