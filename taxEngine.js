// Barèmes fiscaux intégrés (pour éviter les problèmes CORS avec les fichiers JSON)
const TAX_BRACKETS = {
    2023: {
        year: 2023,
        brackets: [
            { min: 0, max: 10777, rate: 0 },
            { min: 10777, max: 27478, rate: 0.11 },
            { min: 27478, max: 78570, rate: 0.30 },
            { min: 78570, max: 168994, rate: 0.41 },
            { min: 168994, max: null, rate: 0.45 }
        ],
        familyQuotient: {
            single: 1,
            married: 2,
            pacs: 2,
            divorced: 1
        },
        childQuotient: 0.5,
        abattementStandard: 0.10,
        abattementStandardMin: 460,
        abattementStandardMax: 15000
    },
    2024: {
        year: 2024,
        brackets: [
            { min: 0, max: 11294, rate: 0 },
            { min: 11294, max: 28797, rate: 0.11 },
            { min: 28797, max: 82341, rate: 0.30 },
            { min: 82341, max: 177106, rate: 0.41 },
            { min: 177106, max: null, rate: 0.45 }
        ],
        familyQuotient: {
            single: 1,
            married: 2,
            pacs: 2,
            divorced: 1
        },
        childQuotient: 0.5,
        abattementStandard: 0.10,
        abattementStandardMin: 460,
        abattementStandardMax: 15000
    }
};

function getTaxBrackets(year) {
    return TAX_BRACKETS[year] || TAX_BRACKETS[2024];
}

function calculateTaxForBracket(income, brackets) {
    let tax = 0;
    let remainingIncome = income;

    for (const bracket of brackets) {
        if (remainingIncome <= 0) break;

        const bracketMax = bracket.max === null ? Infinity : bracket.max;
        const taxableInBracket = Math.min(
            remainingIncome,
            bracketMax - bracket.min
        );

        if (taxableInBracket > 0) {
            tax += taxableInBracket * bracket.rate;
            remainingIncome -= taxableInBracket;
        }
    }

    return Math.round(tax * 100) / 100;
}

function calculateTax(input) {
    const brackets = getTaxBrackets(input.year);
    const explanation = [];

    // 1. Calcul du revenu brut imposable
    const grossTaxableIncome = input.salary;
    explanation.push(
        `Revenu brut imposable : ${grossTaxableIncome.toLocaleString('fr-FR')} €`
    );

    // 2. Abattement forfaitaire de 10% (ou frais réels si fournis)
    let abattement = 0;
    if (input.actualExpenses !== undefined && input.actualExpenses > 0) {
        abattement = Math.min(
            input.actualExpenses,
            brackets.abattementStandardMax
        );
        explanation.push(
            `Abattement frais réels : ${abattement.toLocaleString('fr-FR')} €`
        );
    } else {
        abattement = Math.max(
            brackets.abattementStandardMin,
            Math.min(
                grossTaxableIncome * brackets.abattementStandard,
                brackets.abattementStandardMax
            )
        );
        explanation.push(
            `Abattement forfaitaire 10% : ${abattement.toLocaleString('fr-FR')} €`
        );
    }

    // 3. Revenu net imposable
    let netTaxableIncome = grossTaxableIncome - abattement;

    // 4. Charges déductibles (PER, pensions)
    if (input.deductibleCharges) {
        netTaxableIncome -= input.deductibleCharges;
        explanation.push(
            `Charges déductibles (PER, pensions) : ${input.deductibleCharges.toLocaleString('fr-FR')} €`
        );
    }

    explanation.push(
        `Revenu net imposable : ${netTaxableIncome.toLocaleString('fr-FR')} €`
    );

    // 5. Calcul du quotient familial
    const baseQuotient = brackets.familyQuotient[input.familySituation] || 1;
    const childQuotient = input.numberOfChildren * brackets.childQuotient;
    const familyQuotient = baseQuotient + childQuotient;
    explanation.push(`Quotient familial : ${familyQuotient}`);

    // 6. Revenu imposable par part
    const taxableIncomePerShare = netTaxableIncome / familyQuotient;
    explanation.push(
        `Revenu imposable par part : ${taxableIncomePerShare.toLocaleString('fr-FR')} €`
    );

    // 7. Calcul de l'impôt sur une part
    const grossTaxPerShare = calculateTaxForBracket(
        taxableIncomePerShare,
        brackets.brackets
    );
    const grossTax = grossTaxPerShare * familyQuotient;
    explanation.push(
        `Impôt brut (avant réductions) : ${grossTax.toLocaleString('fr-FR')} €`
    );

    // 8. Réductions d'impôt
    let totalReductions = 0;
    if (input.reductions && input.reductions.donations) {
        const donationReduction = Math.min(
            input.reductions.donations * 0.66,
            0.2 * grossTax
        );
        totalReductions += donationReduction;
        explanation.push(
            `Réduction dons (66%) : ${donationReduction.toLocaleString('fr-FR')} €`
        );
    }
    if (input.reductions && input.reductions.homeEmployment) {
        const homeEmploymentReduction = input.reductions.homeEmployment * 0.5;
        totalReductions += homeEmploymentReduction;
        explanation.push(
            `Réduction emploi à domicile (50%) : ${homeEmploymentReduction.toLocaleString('fr-FR')} €`
        );
    }

    // 9. Impôt final
    const totalTax = Math.max(0, grossTax - totalReductions);
    explanation.push(`Impôt net à payer : ${totalTax.toLocaleString('fr-FR')} €`);

    // 10. Taux moyen et marginal
    const averageRate = netTaxableIncome > 0 ? (totalTax / netTaxableIncome) * 100 : 0;

    let marginalRate = 0;
    for (const bracket of brackets.brackets) {
        const bracketMax = bracket.max === null ? Infinity : bracket.max;
        if (taxableIncomePerShare >= bracket.min && taxableIncomePerShare < bracketMax) {
            marginalRate = bracket.rate * 100;
            break;
        }
    }

    return {
        grossTaxableIncome,
        netTaxableIncome,
        familyQuotient,
        taxableIncomePerShare,
        grossTax,
        totalTax,
        averageRate: Math.round(averageRate * 100) / 100,
        marginalRate: Math.round(marginalRate * 100) / 100,
        explanation,
    };
}

function calculateOptimizations(input, currentResult) {
    const optimizations = [];
    const brackets = getTaxBrackets(input.year);

    // 1. Comparaison abattement 10% vs frais réels
    if (input.actualExpenses === undefined) {
        const standardAbattement = Math.max(
            brackets.abattementStandardMin,
            Math.min(
                input.salary * brackets.abattementStandard,
                brackets.abattementStandardMax
            )
        );

        // Estimation : si frais réels > abattement standard, proposer
        const estimatedActualExpenses = Math.min(input.salary * 0.15, 15000);
        if (estimatedActualExpenses > standardAbattement) {
            const newInput = {
                ...input,
                actualExpenses: estimatedActualExpenses,
            };
            const newResult = calculateTax(newInput);
            const savings = currentResult.totalTax - newResult.totalTax;

            if (savings > 0) {
                optimizations.push({
                    name: 'Frais réels vs abattement 10%',
                    description: `Si vos frais réels dépassent l'abattement forfaitaire de 10%, vous pouvez opter pour les frais réels.`,
                    potentialSavings: savings,
                    newTax: newResult.totalTax,
                    actionRequired: 'Déclarer vos frais réels (frais kilométriques, repas, etc.) dans votre déclaration.',
                });
            }
        }
    }

    // 2. Versement PER (Plan d'Épargne Retraite)
    if (!input.deductibleCharges || input.deductibleCharges < 10000) {
        const perAmount = 3000; // Exemple
        const newInput = {
            ...input,
            deductibleCharges: (input.deductibleCharges || 0) + perAmount,
        };
        const newResult = calculateTax(newInput);
        const savings = currentResult.totalTax - newResult.totalTax;

        if (savings > 0) {
            optimizations.push({
                name: 'Versement PER',
                description: `Un versement de ${perAmount.toLocaleString('fr-FR')} € sur un PER réduit votre revenu imposable.`,
                potentialSavings: savings,
                newTax: newResult.totalTax,
                actionRequired: `Verser ${perAmount.toLocaleString('fr-FR')} € sur un PER avant la fin de l'année.`,
            });
        }
    }

    // 3. Dons aux associations
    if (!input.reductions || !input.reductions.donations || input.reductions.donations < 1000) {
        const donationAmount = 500; // Exemple
        const newInput = {
            ...input,
            reductions: {
                ...(input.reductions || {}),
                donations: ((input.reductions && input.reductions.donations) || 0) + donationAmount,
            },
        };
        const newResult = calculateTax(newInput);
        const savings = currentResult.totalTax - newResult.totalTax;

        if (savings > 0) {
            optimizations.push({
                name: 'Dons aux associations',
                description: `Les dons aux associations ouvrent droit à une réduction d'impôt de 66% (plafonnée à 20% de l'impôt).`,
                potentialSavings: savings,
                newTax: newResult.totalTax,
                actionRequired: `Faire un don de ${donationAmount.toLocaleString('fr-FR')} € à une association d'intérêt général.`,
            });
        }
    }

    // 4. Emploi à domicile
    if (!input.reductions || !input.reductions.homeEmployment || input.reductions.homeEmployment < 5000) {
        const homeEmploymentAmount = 2000; // Exemple
        const newInput = {
            ...input,
            reductions: {
                ...(input.reductions || {}),
                homeEmployment: ((input.reductions && input.reductions.homeEmployment) || 0) + homeEmploymentAmount,
            },
        };
        const newResult = calculateTax(newInput);
        const savings = currentResult.totalTax - newResult.totalTax;

        if (savings > 0) {
            optimizations.push({
                name: 'Emploi à domicile',
                description: `Les dépenses d'emploi à domicile ouvrent droit à une réduction d'impôt de 50%.`,
                potentialSavings: savings,
                newTax: newResult.totalTax,
                actionRequired: `Déclarer ${homeEmploymentAmount.toLocaleString('fr-FR')} € de dépenses d'emploi à domicile (ménage, garde d'enfants, etc.).`,
            });
        }
    }

    return optimizations.sort((a, b) => b.potentialSavings - a.potentialSavings);
}
