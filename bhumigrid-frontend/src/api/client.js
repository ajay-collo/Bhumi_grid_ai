import axios from "axios";


/**
 * Looks up a land record by survey/Gat number.
 *
 * @param {string} surveyNumber - The survey or Gat number to search.
 * @returns {Promise<object>} Matching land record data.
 */
export async function queryLandRecord(surveyNumber) {
  const response = await apiClient.get("/api/records/query", {
    params: { survey_number: surveyNumber },
  });
  return response.data;
}
