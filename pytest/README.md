# Tests de Caja Negra para API SSU Backend

## Estructura del Proyecto

```
pytest/
├── conftest.py              
├── pytest.ini              
├── requirements.txt         
├── run_tests.py            
├── data/
│   └── test_data.py        
├── reports/                
└── tests/
    ├── test_api_health.py      
    ├── test_segments_api.py    
    ├── test_game_groups_api.py 
    ├── test_notifications_api.py 
    ├── test_other_endpoints.py  
    └── test_error_handling.py   
```

## Uso

   ```bash
   pip install -r requirements.txt
   export API_BASE_URL=http://localhost:8080
python run_tests.py
python run_tests.py --install
