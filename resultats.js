// Script pour afficher les résultats
document.addEventListener('DOMContentLoaded', function() {
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const resultsDiv = document.getElementById('results');

    try {
        // Récupérer les paramètres de l'URL
        const urlParams = new URLSearchParams(window.location.search);
        
        const input = {
            year: parseInt(urlParams.get('year') || '2024'),
            familySituation: urlParams.get('familySituation') || 'single',
            numberOfChildren: parseInt(urlParams.get('numberOfChildren') || '0'),
            salary: parseFloat(urlParams.get('salary') || '0'),
            deductibleCharges: urlParams.get('deductibleCharges') 
                ? parseFloat(urlParams.get('deductibleCharges')) 
                : undefined,
            reductions: {
                donations: urlParams.get('donations') 
                    ? parseFloat(urlParams.get('donations')) 
                    : undefined,
                homeEmployment: urlParams.get('homeEmployment') 
                    ? parseFloat(urlParams.get('homeEmployment')) 
                    : undefined,
            },
            actualExpenses: urlParams.get('actualExpenses') 
                ? parseFloat(urlParams.get('actualExpenses')) 
                : undefined,
        };

        // Vérifier que les données essentielles sont présentes
        if (!input.salary || input.salary <= 0) {
            throw new Error('Revenus manquants ou invalides');
        }

        // Calculer l'impôt
        const taxResult = calculateTax(input);
        const optimizations = calculateOptimizations(input, taxResult);

        // Masquer le loading
        loadingDiv.style.display = 'none';

        // Afficher les résultats
        displayResults(taxResult, optimizations);
        resultsDiv.style.display = 'block';

    } catch (error) {
        console.error('Erreur lors du calcul:', error);
        loadingDiv.style.display = 'none';
        errorDiv.style.display = 'block';
    }
});

function displayResults(result, optimizations) {
    // Afficher l'impôt total
    document.getElementById('totalTax').textContent = 
        result.totalTax.toLocaleString('fr-FR') + ' €';

    // Afficher les taux
    document.getElementById('averageRate').textContent = 
        result.averageRate.toFixed(2) + '%';
    document.getElementById('marginalRate').textContent = 
        result.marginalRate.toFixed(2) + '%';

    // Afficher l'explication
    const explanationList = document.getElementById('explanation');
    explanationList.innerHTML = '';
    result.explanation.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        explanationList.appendChild(li);
    });

    // Afficher les optimisations
    if (optimizations.length > 0) {
        const optimizationsDiv = document.getElementById('optimizations');
        const optimizationsList = document.getElementById('optimizationsList');
        optimizationsList.innerHTML = '';

        optimizations.forEach(opt => {
            const div = document.createElement('div');
            div.className = 'optimization-item';
            div.innerHTML = `
                <div class="optimization-header">
                    <h3>${opt.name}</h3>
                    <div class="optimization-savings">
                        <div class="amount">-${opt.potentialSavings.toLocaleString('fr-FR')} €</div>
                        <div class="new-tax">Nouvel impôt : ${opt.newTax.toLocaleString('fr-FR')} €</div>
                    </div>
                </div>
                <p>${opt.description}</p>
                <div class="optimization-action">
                    <p><strong>Action requise :</strong> ${opt.actionRequired}</p>
                </div>
            `;
            optimizationsList.appendChild(div);
        });

        optimizationsDiv.style.display = 'block';
    }
}
